'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import {
    FiArrowLeft,
    FiPlay,
    FiCheckCircle,
    FiClock,
    FiAlertCircle,
    FiCheck,
    FiUser,
    FiBookOpen,
    FiList,
    FiBarChart2,
    FiChevronRight
} from 'react-icons/fi';
import { getCourseById, updateLessonProgress, markLessonComplete, getNextLesson } from '../../../lib/mockData';

/**
 * Course Learning Page - New Design
 * LEFT (40%): Video Player
 * RIGHT (60%): Course Content
 */

export default function CoursePage() {
    const router = useRouter();
    const params = useParams();
    const courseId = params.courseId;

    // State
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentLesson, setCurrentLesson] = useState(null);
    const [playerReady, setPlayerReady] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [lastSavedTime, setLastSavedTime] = useState(0);
    const [isSaving, setIsSaving] = useState(false);
    const [showCompleteMessage, setShowCompleteMessage] = useState(false);
    const [videoError, setVideoError] = useState(null);

    // Refs
    const playerRef = useRef(null);
    const saveIntervalRef = useRef(null);
    const hasSeekedRef = useRef(false);

    // Load course data
    useEffect(() => {
        if (courseId) {
            loadCourse();
        }
    }, [courseId]);

    const loadCourse = () => {
        setLoading(true);
        const courseData = getCourseById(courseId);

        if (courseData) {
            setCourse(courseData);
            if (courseData.lessons && courseData.lessons.length > 0) {
                setCurrentLesson(courseData.lessons[0]);
                setLastSavedTime(courseData.lessons[0].lastWatchedTime || 0);
            }
        }
        setLoading(false);
    };

    // Select a lesson
    const selectLesson = (lesson) => {
        if (!lesson) return;

        setPlayerReady(false);
        setIsPlaying(false);
        hasSeekedRef.current = false;
        setVideoError(null);

        setCurrentLesson(lesson);
        setLastSavedTime(lesson.lastWatchedTime || 0);
        setShowCompleteMessage(false);

        if (playerRef.current) {
            loadYouTubeVideo(lesson.youtubeVideoId, lesson.lastWatchedTime);
        }
    };

    // Load YouTube video
    const loadYouTubeVideo = (videoId, startTime = 0) => {
        if (!playerRef.current || !videoId) return;

        if (!videoId || videoId.length < 5) {
            setVideoError('This lesson video is not available yet');
            return;
        }

        playerRef.current.loadVideoById({
            videoId: videoId,
            startSeconds: startTime
        });
    };

    // Initialize YouTube player
    useEffect(() => {
        if (!currentLesson) return;

        if (!currentLesson.youtubeVideoId || currentLesson.youtubeVideoId.length < 5) {
            setVideoError('This lesson video is not available yet');
            return;
        }

        if (!window.YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = () => {
                createPlayer();
            };
        } else if (!playerRef.current) {
            createPlayer();
        } else {
            loadYouTubeVideo(currentLesson.youtubeVideoId, currentLesson.lastWatchedTime);
        }

        return () => {
            if (saveIntervalRef.current) {
                clearInterval(saveIntervalRef.current);
            }
        };
    }, [currentLesson?.lessonId]);

    // Create YouTube player
    const createPlayer = () => {
        if (!currentLesson?.youtubeVideoId || playerRef.current) return;

        try {
            playerRef.current = new window.YT.Player('youtube-player', {
                height: '100%',
                width: '100%',
                videoId: currentLesson.youtubeVideoId,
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
            setVideoError('This lesson video is not available yet');
        }
    };

    const onPlayerReady = (event) => {
        setPlayerReady(true);
        if (currentLesson?.lastWatchedTime > 0 && !hasSeekedRef.current) {
            event.target.seekTo(currentLesson.lastWatchedTime, true);
            hasSeekedRef.current = true;
        }
    };

    const onPlayerError = (event) => {
        setVideoError('This lesson video is not available yet');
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

    // Progress saving
    const startProgressSaving = () => {
        if (saveIntervalRef.current) {
            clearInterval(saveIntervalRef.current);
        }

        saveIntervalRef.current = setInterval(() => {
            if (playerRef.current && playerRef.current.getCurrentTime) {
                const currentTime = playerRef.current.getCurrentTime();
                const duration = playerRef.current.getDuration();
                saveProgress(currentTime);

                if (duration > 0 && currentTime / duration >= 0.9 && !currentLesson.isCompleted) {
                    handleVideoComplete();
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

    const saveProgress = (currentTime) => {
        if (!course || !currentLesson) return;
        setIsSaving(true);
        updateLessonProgress(course.courseId, currentLesson.lessonId, Math.floor(currentTime), false);
        setLastSavedTime(Math.floor(currentTime));
        setIsSaving(false);
    };

    const saveProgressNow = () => {
        if (playerRef.current && playerRef.current.getCurrentTime) {
            const currentTime = playerRef.current.getCurrentTime();
            saveProgress(currentTime);
        }
    };

    const handleVideoComplete = () => {
        if (!course || !currentLesson || currentLesson.isCompleted) return;

        markLessonComplete(course.courseId, currentLesson.lessonId);

        setCourse(prev => ({
            ...prev,
            completedLessons: prev.completedLessons + 1,
            progress: Math.round(((prev.completedLessons + 1) / prev.totalLessons) * 100)
        }));

        setCurrentLesson(prev => ({ ...prev, isCompleted: true }));
        setShowCompleteMessage(true);

        const nextLesson = getNextLesson(course.courseId, currentLesson.lessonId);
        if (nextLesson) {
            setTimeout(() => {
                selectLesson(nextLesson);
                setShowCompleteMessage(false);
            }, 2000);
        }
    };

    const handleManualComplete = () => {
        if (!course || !currentLesson || currentLesson.isCompleted) return;

        markLessonComplete(course.courseId, currentLesson.lessonId);

        setCourse(prev => ({
            ...prev,
            completedLessons: prev.completedLessons + 1,
            progress: Math.round(((prev.completedLessons + 1) / prev.totalLessons) * 100)
        }));

        setCurrentLesson(prev => ({ ...prev, isCompleted: true }));

        const nextLesson = getNextLesson(course.courseId, currentLesson.lessonId);
        if (nextLesson) {
            selectLesson(nextLesson);
        }
    };

    const formatTime = (seconds) => {
        if (!seconds || seconds === 0) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getProgress = () => {
        if (!course || !course.lessons) return 0;
        const completed = course.lessons.filter(l => l.isCompleted).length;
        return Math.round((completed / course.lessons.length) * 100);
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-900">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
            </div>
        );
    }

    // Course not found
    if (!course) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white">
                <FiAlertCircle size={64} className="text-red-500 mb-4" />
                <h1 className="text-2xl font-bold mb-2">Course Not Found</h1>
                <p className="text-slate-400 mb-4">The course you're looking for doesn't exist.</p>
                <Link href="/courses" className="text-teal-400 hover:underline">
                    Back to Courses
                </Link>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-slate-50">
            {/* Header */}
            <header className="bg-slate-900 border-b border-slate-700 px-6 py-3 flex items-center justify-between shrink-0">
                <div className="flex items-center">
                    <Link href="/courses" className="text-slate-400 hover:text-white mr-4 transition">
                        <FiArrowLeft size={24} />
                    </Link>
                    <h1 className="text-white font-semibold text-lg truncate">{course.courseTitle}</h1>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <div className="w-32 bg-slate-700 rounded-full h-2">
                            <div
                                className="bg-teal-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${getProgress()}%` }}
                            ></div>
                        </div>
                        <span className="text-slate-300 text-sm">{getProgress()}%</span>
                    </div>
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">
                {/* LEFT SECTION (40%) - Video Player */}
                <section className="w-2/5 bg-slate-900 flex flex-col">
                    {/* Video Container */}
                    <div className="relative flex-1 bg-black">
                        {videoError ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 p-8">
                                <FiAlertCircle size={64} className="text-slate-500 mb-4" />
                                <h2 className="text-xl font-semibold text-white mb-2">Video Not Available</h2>
                                <p className="text-slate-400 text-center max-w-md">{videoError}</p>
                            </div>
                        ) : (
                            <div id="youtube-player" className="w-full h-full"></div>
                        )}

                        {!playerReady && !videoError && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
                                    <p className="text-slate-400">Loading video...</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Video Info */}
                    <div className="bg-slate-800 border-t border-slate-700 p-4">
                        <h3 className="text-white text-lg font-semibold mb-2">{currentLesson?.lessonTitle}</h3>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 text-sm">
                                {lastSavedTime > 0 && !currentLesson?.isCompleted && (
                                    <span className="text-amber-400 flex items-center">
                                        <FiClock className="mr-1" />
                                        Resume at {formatTime(lastSavedTime)}
                                    </span>
                                )}
                                {isSaving && (
                                    <span className="text-blue-400">Saving...</span>
                                )}
                            </div>
                            {currentLesson?.isCompleted && (
                                <span className="flex items-center text-green-400 text-sm">
                                    <FiCheckCircle className="mr-1" />
                                    Completed
                                </span>
                            )}
                        </div>
                        {showCompleteMessage && (
                            <div className="mt-3 p-2 bg-green-900/50 rounded-lg flex items-center text-green-400 text-sm">
                                <FiCheck className="mr-2" />
                                Lesson completed! Loading next...
                            </div>
                        )}
                    </div>
                </section>

                {/* RIGHT SECTION (60%) - Course Content */}
                <section className="w-3/5 bg-white overflow-y-auto">
                    <div className="p-6">
                        {/* Course Overview */}
                        <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-6 mb-6 border border-slate-200">
                            <h2 className="text-2xl font-bold text-slate-900 mb-3">{course.courseTitle}</h2>
                            <p className="text-slate-600 mb-4 leading-relaxed">{course.description}</p>

                            <div className="flex flex-wrap gap-4 text-sm">
                                <div className="flex items-center text-slate-600">
                                    <FiUser className="mr-2 text-teal-600" />
                                    <span>{course.instructor}</span>
                                </div>
                                <div className="flex items-center text-slate-600">
                                    <FiList className="mr-2 text-teal-600" />
                                    <span>{course.lessons.length} lessons</span>
                                </div>
                                <div className="flex items-center text-slate-600">
                                    <FiBarChart2 className="mr-2 text-teal-600" />
                                    <span>Beginner Level</span>
                                </div>
                            </div>
                        </div>

                        {/* Progress & Actions */}
                        <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-slate-700 font-medium">Course Progress</span>
                                <span className="text-teal-600 font-bold">{getProgress()}%</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-3 mb-4">
                                <div
                                    className="bg-gradient-to-r from-teal-500 to-teal-600 h-3 rounded-full transition-all duration-500"
                                    style={{ width: `${getProgress()}%` }}
                                ></div>
                            </div>
                            <div className="flex space-x-3">
                                <button
                                    onClick={handleManualComplete}
                                    disabled={currentLesson?.isCompleted}
                                    className={`flex-1 flex items-center justify-center px-4 py-2.5 rounded-lg font-medium transition ${currentLesson?.isCompleted
                                        ? 'bg-green-500 text-white cursor-default'
                                        : 'bg-teal-600 text-white hover:bg-teal-700'
                                        }`}
                                >
                                    <FiCheck className="mr-2" />
                                    {currentLesson?.isCompleted ? 'Completed' : 'Mark Complete'}
                                </button>
                                <button
                                    onClick={() => saveProgressNow()}
                                    className="px-4 py-2.5 rounded-lg font-medium border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
                                >
                                    Save Progress
                                </button>
                            </div>
                        </div>

                        {/* Course Curriculum */}
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                                <FiBookOpen className="mr-2 text-teal-600" />
                                Course Curriculum
                            </h3>

                            <div className="space-y-2">
                                {course.lessons.map((lesson, index) => (
                                    <button
                                        key={lesson.lessonId}
                                        onClick={() => selectLesson(lesson)}
                                        className={`w-full flex items-center p-4 rounded-lg transition-all duration-200 ${currentLesson?.lessonId === lesson.lessonId
                                            ? 'bg-teal-50 border-l-4 border-teal-500 shadow-sm'
                                            : 'bg-white border border-slate-200 hover:border-teal-300 hover:shadow-sm'
                                            }`}
                                    >
                                        {/* Status */}
                                        <div className="mr-4 flex-shrink-0">
                                            {lesson.isCompleted ? (
                                                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                                    <FiCheck className="text-white" size={16} />
                                                </div>
                                            ) : currentLesson?.lessonId === lesson.lessonId ? (
                                                <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center">
                                                    <FiPlay className="text-white" size={14} />
                                                </div>
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-medium text-sm">
                                                    {index + 1}
                                                </div>
                                            )}
                                        </div>

                                        {/* Lesson Info */}
                                        <div className="flex-1 text-left">
                                            <div className={`font-medium ${currentLesson?.lessonId === lesson.lessonId
                                                ? 'text-teal-700'
                                                : 'text-slate-700'
                                                }`}>
                                                {lesson.lessonTitle}
                                            </div>
                                            <div className="flex items-center mt-1 text-sm text-slate-400">
                                                <FiClock className="mr-1" size={12} />
                                                {formatTime(lesson.duration)}
                                                {lesson.lastWatchedTime > 0 && !lesson.isCompleted && (
                                                    <span className="ml-2 text-amber-500">
                                                        • {formatTime(lesson.lastWatchedTime)} watched
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Arrow */}
                                        <FiChevronRight className={`text-slate-300 ${currentLesson?.lessonId === lesson.lessonId
                                            ? 'text-teal-500'
                                            : ''
                                            }`} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
