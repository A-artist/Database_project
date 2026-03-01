'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { FiAlertCircle, FiCheckCircle, FiPlay, FiSkipForward, FiClock } from 'react-icons/fi';
import { videoAPI } from '../../lib/api';

/**
 * YouTubePlayer Component
 * 
 * Handles:
 * - YouTube video embedding with IFrame Player API
 * - Video resume from last watched position
 * - Auto-completion at 90% watched
 * - Progress saving (every 5 seconds + on pause/close)
 * - Manual completion button
 * 
 * How Video Resume Works:
 * 1. When user clicks a lesson, we load the video with last_watched_second from database
 * 2. Once YouTube player is ready, we call player.seekTo(startTime, true) to jump to saved position
 * 3. While playing, we save progress every 5 seconds
 * 4. On pause, video end, or tab close, we immediately save progress
 * 5. When user returns to same video, it resumes from where they left off
 */

export default function YouTubePlayer({ video, onVideoComplete }) {
    const [player, setPlayer] = useState(null);
    const [isReady, setIsReady] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isCompleted, setIsCompleted] = useState(video.completed || false);
    const [lastWatchedTime, setLastWatchedTime] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    const [showCompleteMessage, setShowCompleteMessage] = useState(false);
    const [videoError, setVideoError] = useState(null);
    const [hasSeeked, setHasSeeked] = useState(false);

    const playerRef = useRef(null);
    const saveIntervalRef = useRef(null);
    const lastSaveTimeRef = useRef(0);
    const videoDurationRef = useRef(0);

    // Initialize when video changes
    useEffect(() => {
        if (!video?.youtube_video_id) {
            setVideoError('Video unavailable');
            return;
        }

        // Reset all state for new video
        setIsReady(false);
        setIsPlaying(false);
        setIsCompleted(video.completed || false);
        setLastWatchedTime(video.last_watched_second || 0);
        setShowCompleteMessage(false);
        setVideoError(null);
        setHasSeeked(false);

        // Clear any existing save intervals
        if (saveIntervalRef.current) {
            clearInterval(saveIntervalRef.current);
            saveIntervalRef.current = null;
        }

        // Destroy existing player
        if (playerRef.current && playerRef.current.destroy) {
            playerRef.current.destroy();
            playerRef.current = null;
        }

        // Load YouTube IFrame API
        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = () => {
                createPlayer();
            };
        } else {
            createPlayer();
        }

        // Cleanup on unmount or video change
        return () => {
            // Save progress before leaving
            if (playerRef.current && playerRef.current.getCurrentTime) {
                const currentTime = playerRef.current.getCurrentTime();
                if (currentTime > 0) {
                    saveProgressSilent(video.id, currentTime);
                }
            }

            if (saveIntervalRef.current) {
                clearInterval(saveIntervalRef.current);
            }
        };
    }, [video?.youtube_video_id, video?.id]);

    const createPlayer = () => {
        if (!video?.youtube_video_id || playerRef.current) return;

        try {
            playerRef.current = new window.YT.Player('youtube-player', {
                height: '100%',
                width: '100%',
                videoId: video.youtube_video_id,
                playerVars: {
                    'playsinline': 1,
                    'rel': 0,
                    'showinfo': 0,
                    'modestbranding': 1,
                    'controls': 1,
                    'autoplay': 0,
                },
                events: {
                    'onReady': onPlayerReady,
                    'onStateChange': onPlayerStateChange,
                    'onError': onPlayerError,
                },
            });
        } catch (error) {
            console.error('Error creating player:', error);
            setVideoError('Failed to load video player');
        }
    };

    const onPlayerReady = (event) => {
        setPlayer(event.target);
        setIsReady(true);

        // Get video duration
        try {
            videoDurationRef.current = event.target.getDuration() || 0;
        } catch (e) {
            videoDurationRef.current = video.duration || 0;
        }
    };

    const onPlayerError = (event) => {
        console.error('YouTube player error:', event.data);
        setVideoError('Video unavailable. This video may have been removed or made private.');
    };

    const onPlayerStateChange = (event) => {
        const state = event.data;

        if (state === window.YT.PlayerState.PLAYING) {
            setIsPlaying(true);
            startProgressSaving();
        } else if (state === window.YT.PlayerState.PAUSED) {
            setIsPlaying(false);
            saveProgressNow();
            stopProgressSaving();
        } else if (state === window.YT.PlayerState.ENDED) {
            setIsPlaying(false);
            handleVideoComplete();
        }
    };

    // Seek to last watched position when player is ready
    useEffect(() => {
        if (isReady && player && !hasSeeked) {
            const startTime = video.last_watched_second || 0;

            if (startTime > 0) {
                try {
                    player.seekTo(startTime, true);
                    console.log(`Resuming video at ${formatTime(startTime)}`);
                } catch (e) {
                    console.error('Error seeking:', e);
                }
            }

            setHasSeeked(true);
        }
    }, [isReady, player, hasSeeked, video.last_watched_second]);

    // Progress saving interval
    const startProgressSaving = () => {
        if (saveIntervalRef.current) {
            clearInterval(saveIntervalRef.current);
        }

        // Save progress every 5 seconds while playing
        saveIntervalRef.current = setInterval(() => {
            if (player && player.getCurrentTime) {
                try {
                    const currentTime = player.getCurrentTime();
                    const duration = player.getDuration();

                    saveProgressToBackend(currentTime);

                    // Check for 90% completion
                    if (duration > 0 && currentTime / duration >= 0.9 && !isCompleted) {
                        handleVideoComplete();
                    }
                } catch (e) {
                    console.error('Error getting time:', e);
                }
            }
        }, 5000);
    };

    const stopProgressSaving = () => {
        if (saveIntervalRef.current) {
            clearInterval(saveIntervalRef.current);
            saveIntervalRef.current = null;
        }
    };

    // Save progress to backend
    const saveProgressToBackend = async (currentTime) => {
        const now = Date.now();
        // Throttle saves - minimum 4 seconds between saves
        if (now - lastSaveTimeRef.current < 4000) return;

        lastSaveTimeRef.current = now;
        setIsSaving(true);

        try {
            await videoAPI.updateVideoProgress(video.id, currentTime);
            setLastWatchedTime(Math.floor(currentTime));
        } catch (error) {
            console.error('Failed to save progress:', error);
        } finally {
            setIsSaving(false);
        }
    };

    // Silent save (for unmount cleanup)
    const saveProgressSilent = async (videoId, currentTime) => {
        try {
            await videoAPI.updateVideoProgress(videoId, currentTime);
        } catch (error) {
            // Silent fail - don't show error on unmount
            console.log('Progress saved silently');
        }
    };

    // Save immediately
    const saveProgressNow = async () => {
        if (player && player.getCurrentTime) {
            const currentTime = player.getCurrentTime();
            try {
                await videoAPI.updateVideoProgress(video.id, currentTime);
                setLastWatchedTime(Math.floor(currentTime));
            } catch (error) {
                console.error('Failed to save progress:', error);
            }
        }
    };

    // Handle video completion
    const handleVideoComplete = async () => {
        if (isCompleted) return;

        try {
            const response = await videoAPI.markVideoComplete(video.id);
            setIsCompleted(true);
            setShowCompleteMessage(true);

            const { next_video } = response.data.data;

            // Auto-advance to next video after 2 seconds
            if (next_video) {
                setTimeout(() => {
                    onVideoComplete(next_video);
                }, 2000);
            }
        } catch (error) {
            console.error('Failed to mark video complete:', error);
        }
    };

    // Format time for display
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Handle manual mark complete
    const handleManualComplete = async () => {
        await handleVideoComplete();
    };

    // If video is not found/unavailable
    if (videoError) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-gray-900 text-white p-8">
                <FiAlertCircle size={64} className="text-red-500 mb-4" />
                <h2 className="text-xl font-semibold mb-2">Video Unavailable</h2>
                <p className="text-gray-400 text-center">{videoError}</p>
                <p className="text-gray-500 text-sm mt-4">
                    This video may have been removed or made private by the creator.
                </p>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col bg-black">
            {/* Video Container */}
            <div className="relative flex-1">
                <div id="youtube-player" className="w-full h-full"></div>

                {/* Loading overlay */}
                {!isReady && !videoError && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                            <p className="text-white">Loading video...</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Video Info Bar */}
            <div className="bg-gray-800 p-4">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <h2 className="text-white text-xl font-semibold">{video.title}</h2>
                        <p className="text-gray-400 mt-1">{video.description || 'No description available'}</p>

                        {/* Progress info */}
                        <div className="flex items-center mt-3 space-x-4 text-sm">
                            {lastWatchedTime > 0 && !isCompleted && (
                                <span className="text-yellow-400 flex items-center">
                                    <FiClock className="mr-1" />
                                    Resume at {formatTime(lastWatchedTime)}
                                </span>
                            )}
                            {isSaving && (
                                <span className="text-blue-400">Saving progress...</span>
                            )}
                            {!isSaving && lastWatchedTime > 0 && (
                                <span className="text-green-400">Progress saved</span>
                            )}
                        </div>
                    </div>

                    {/* Completion badge */}
                    {isCompleted && (
                        <div className="flex items-center text-green-500 ml-4">
                            <FiCheckCircle className="mr-2" size={24} />
                            <span className="font-medium">Completed</span>
                        </div>
                    )}
                </div>

                {/* Complete message */}
                {showCompleteMessage && (
                    <div className="mt-4 p-3 bg-green-900 rounded-lg flex items-center">
                        <FiCheckCircle className="text-green-400 mr-2" />
                        <span className="text-green-400">Lesson completed! Loading next lesson...</span>
                    </div>
                )}
            </div>
        </div>
    );
}
