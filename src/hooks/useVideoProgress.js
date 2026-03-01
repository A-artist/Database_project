import { useState, useEffect, useRef, useCallback } from 'react';
import { videoAPI } from '../lib/api';

/**
 * Custom hook for video progress tracking
 * Handles:
 * - Resuming from last watched position
 * - Saving progress periodically
 * - Marking video as complete
 * - Auto-advancing to next video
 */
export const useVideoProgress = (videoId, videoDuration = 0) => {
    const [lastWatchedTime, setLastWatchedTime] = useState(0);
    const [isCompleted, setIsCompleted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [nextVideo, setNextVideo] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const playerRef = useRef(null);
    const saveIntervalRef = useRef(null);
    const lastSaveTimeRef = useRef(0);

    // Fetch initial progress on mount
    useEffect(() => {
        if (videoId) {
            fetchVideoProgress();
        }

        return () => {
            // Cleanup on unmount - save final progress
            if (saveIntervalRef.current) {
                clearInterval(saveIntervalRef.current);
            }
        };
    }, [videoId]);

    const fetchVideoProgress = async () => {
        if (!videoId) return;

        try {
            setIsLoading(true);
            const response = await videoAPI.getVideoProgress(videoId);
            const { last_watched_second, completed } = response.data.data;

            setLastWatchedTime(last_watched_second || 0);
            setIsCompleted(completed || false);
        } catch (error) {
            console.error('Failed to fetch video progress:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Save progress to backend (throttled)
    const saveProgress = useCallback(async (currentTime) => {
        // Don't save too frequently (every 5 seconds max)
        const now = Date.now();
        if (now - lastSaveTimeRef.current < 5000) return;

        lastSaveTimeRef.current = now;
        setIsSaving(true);

        try {
            await videoAPI.updateVideoProgress(videoId, currentTime);
        } catch (error) {
            console.error('Failed to save progress:', error);
        } finally {
            setIsSaving(false);
        }
    }, [videoId]);

    // Mark video as complete
    const markComplete = useCallback(async () => {
        if (isCompleted) return;

        try {
            const response = await videoAPI.markVideoComplete(videoId);
            const { next_video } = response.data.data;

            setIsCompleted(true);
            setNextVideo(next_video);

            return next_video;
        } catch (error) {
            console.error('Failed to mark video complete:', error);
            return null;
        }
    }, [videoId, isCompleted]);

    // Setup periodic progress saving
    const setupProgressSaving = useCallback((player) => {
        playerRef.current = player;

        // Clear existing interval
        if (saveIntervalRef.current) {
            clearInterval(saveIntervalRef.current);
        }

        // Save progress every 5 seconds while playing
        saveIntervalRef.current = setInterval(() => {
            if (playerRef.current && playerRef.current.getCurrentTime) {
                const currentTime = playerRef.current.getCurrentTime();
                saveProgress(currentTime);
            }
        }, 5000);
    }, [saveProgress]);

    // Handle video state changes
    const handleVideoStateChange = useCallback((state, player) => {
        // State: 1 = playing, 2 = paused, 3 = buffering, etc.
        if (state === 1) {
            // Video started playing - setup periodic saving
            setupProgressSaving(player);
        } else if (state === 2) {
            // Video paused - save immediately
            if (player && player.getCurrentTime) {
                const currentTime = player.getCurrentTime();
                saveProgress(currentTime);
            }
            // Clear interval when paused
            if (saveIntervalRef.current) {
                clearInterval(saveIntervalRef.current);
            }
        } else if (state === 0) {
            // Video ended - mark complete
            markComplete();
        }
    }, [setupProgressSaving, saveProgress, markComplete]);

    // Handle video completion (reached 90% of duration)
    const checkCompletion = useCallback((currentTime, duration) => {
        if (duration > 0 && currentTime / duration >= 0.9 && !isCompleted) {
            markComplete();
        }
    }, [isCompleted, markComplete]);

    return {
        lastWatchedTime,
        isCompleted,
        isLoading,
        nextVideo,
        isSaving,
        fetchVideoProgress,
        saveProgress,
        markComplete,
        handleVideoStateChange,
        setupProgressSaving,
        checkCompletion,
    };
};

export default useVideoProgress;
