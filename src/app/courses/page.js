'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiBook, FiPlay, FiClock, FiArrowLeft, FiCheckCircle, FiUser } from 'react-icons/fi';
import { getAllCourses } from '../../lib/mockData';

/**
 * Course Listing Page - Browse all technical courses
 */

export default function CoursesPage() {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load courses from mock data
        const coursesData = getAllCourses();
        setCourses(coursesData);
        setLoading(false);
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <Link href="/" className="text-2xl font-bold text-teal-600">
                                TechLearn
                            </Link>
                        </div>
                        <nav className="flex items-center space-x-4">
                            <Link
                                href="/courses"
                                className="text-slate-600 hover:text-teal-600 font-medium"
                            >
                                Browse Courses
                            </Link>
                            <Link
                                href="/login"
                                className="text-slate-600 hover:text-teal-600 font-medium"
                            >
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 font-medium transition"
                            >
                                Register
                            </Link>
                        </nav>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-slate-900 mb-3">Technical Courses</h1>
                    <p className="text-xl text-slate-600">Master technical skills with our comprehensive courses</p>
                </div>

                {courses.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                        <FiBook className="mx-auto h-16 w-16 text-slate-300" />
                        <h3 className="mt-4 text-xl font-semibold text-slate-900">No courses available</h3>
                        <p className="mt-2 text-slate-500">Check back later for new courses.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {courses.map((course) => (
                            <Link
                                key={course.courseId}
                                href={`/course/${course.courseId}`}
                                className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-lg hover:border-teal-300 transition duration-300 overflow-hidden block group"
                            >
                                {/* Course Thumbnail */}
                                <div className="h-40 bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center relative overflow-hidden">
                                    <FiPlay className="h-16 w-16 text-white opacity-60 group-hover:opacity-80 transition" />

                                    {/* Progress overlay */}
                                    {course.progress > 0 && (
                                        <div className="absolute bottom-0 left-0 right-0">
                                            <div className="h-1 bg-slate-600">
                                                <div
                                                    className="h-full bg-teal-500"
                                                    style={{ width: `${course.progress}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Course Info */}
                                <div className="p-6">
                                    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-teal-700 transition">
                                        {course.courseTitle}
                                    </h3>
                                    <p className="text-slate-600 text-sm mb-4 line-clamp-2">
                                        {course.description}
                                    </p>

                                    {/* Instructor & Lessons */}
                                    <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                                        <span className="flex items-center">
                                            <FiUser className="mr-1" />
                                            {course.instructor}
                                        </span>
                                        <span className="flex items-center">
                                            <FiClock className="mr-1" />
                                            {course.totalLessons} lessons
                                        </span>
                                    </div>

                                    {/* Progress indicator if started */}
                                    {course.progress > 0 && (
                                        <div className="mb-4">
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="text-slate-600">Progress</span>
                                                <span className="font-semibold text-teal-600">{course.progress}%</span>
                                            </div>
                                            <div className="w-full bg-slate-200 rounded-full h-2">
                                                <div
                                                    className="bg-teal-500 h-2 rounded-full"
                                                    style={{ width: `${course.progress}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Action */}
                                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                        <span className="text-teal-600 font-semibold">
                                            {course.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                                        </span>
                                        {course.completedLessons > 0 && (
                                            <span className="flex items-center text-green-600 text-sm">
                                                <FiCheckCircle className="mr-1" />
                                                {course.completedLessons} completed
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
