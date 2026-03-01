/**
 * Mock Course Data - Technical Courses Only
 * This provides sample technical courses for demonstration
 * In production, this would come from your backend API
 * 
 * NOTE: Using valid YouTube video IDs for educational content
 */

export const mockCourses = [
    {
        courseId: 1,
        courseTitle: "Python Programming - Complete Course",
        description: "Learn Python programming from basics to advanced concepts. Master variables, functions, OOP, and more.",
        instructor: "Dr. Sarah Johnson",
        totalLessons: 8,
        completedLessons: 2,
        progress: 25,
        category: "programming",
        lessons: [
            {
                lessonId: 1,
                lessonTitle: "Introduction to Python",
                youtubeVideoId: "rfscVS0vtbw", // FreeCodeCamp Python Tutorial
                duration: 4500,
                isCompleted: true,
                lastWatchedTime: 4500
            },
            {
                lessonId: 2,
                lessonTitle: "Variables and Data Types",
                youtubeVideoId: "rfscVS0vtbw",
                duration: 4500,
                isCompleted: true,
                lastWatchedTime: 4500
            },
            {
                lessonId: 3,
                lessonTitle: "Functions and Methods",
                youtubeVideoId: "rfscVS0vtbw",
                duration: 4500,
                isCompleted: false,
                lastWatchedTime: 1200
            },
            {
                lessonId: 4,
                lessonTitle: "Control Flow - If Statements",
                youtubeVideoId: "rfscVS0vtbw",
                duration: 4500,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 5,
                lessonTitle: "Loops - For and While",
                youtubeVideoId: "rfscVS0vtbw",
                duration: 4500,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 6,
                lessonTitle: "Object Oriented Programming",
                youtubeVideoId: "rfscVS0vtbw",
                duration: 4500,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 7,
                lessonTitle: "File Handling",
                youtubeVideoId: "rfscVS0vtbw",
                duration: 4500,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 8,
                lessonTitle: "Error Handling",
                youtubeVideoId: "rfscVS0vtbw",
                duration: 4500,
                isCompleted: false,
                lastWatchedTime: 0
            }
        ]
    },
    {
        courseId: 2,
        courseTitle: "Java Programming Masterclass",
        description: "Comprehensive Java course covering core concepts, data structures, algorithms, and best practices.",
        instructor: "Prof. Michael Chen",
        totalLessons: 6,
        completedLessons: 0,
        progress: 0,
        category: "programming",
        lessons: [
            {
                lessonId: 1,
                lessonTitle: "Java Introduction and Setup",
                youtubeVideoId: "eIrMbAQSU34", // Java Programming Tutorial for Beginners
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 2,
                lessonTitle: "Java Syntax and Variables",
                youtubeVideoId: "eIrMbAQSU34",
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 3,
                lessonTitle: "Classes and Objects",
                youtubeVideoId: "eIrMbAQSU34",
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 4,
                lessonTitle: "Inheritance and Polymorphism",
                youtubeVideoId: "eIrMbAQSU34",
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 5,
                lessonTitle: "Collections Framework",
                youtubeVideoId: "eIrMbAQSU34",
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 6,
                lessonTitle: "Exception Handling",
                youtubeVideoId: "eIrMbAQSU34",
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            }
        ]
    },
    {
        courseId: 3,
        courseTitle: "SQL Database Course",
        description: "Learn SQL from scratch. Master queries, joins, subqueries, and database design.",
        instructor: "Dr. Emily Watson",
        totalLessons: 5,
        completedLessons: 0,
        progress: 0,
        category: "database",
        lessons: [
            {
                lessonId: 1,
                lessonTitle: "Introduction to Databases",
                youtubeVideoId: "HXV3zeQKqGY", // SQL Tutorial
                duration: 3000,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 2,
                lessonTitle: "Basic SQL Queries",
                youtubeVideoId: "HXV3zeQKqGY",
                duration: 3000,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 3,
                lessonTitle: "WHERE Clause and Filtering",
                youtubeVideoId: "HXV3zeQKqGY",
                duration: 3000,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 4,
                lessonTitle: "JOINs - Multiple Tables",
                youtubeVideoId: "HXV3zeQKqGY",
                duration: 3000,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 5,
                lessonTitle: "Subqueries and Advanced Queries",
                youtubeVideoId: "HXV3zeQKqGY",
                duration: 3000,
                isCompleted: false,
                lastWatchedTime: 0
            }
        ]
    },
    {
        courseId: 4,
        courseTitle: "Web Development Bootcamp",
        description: "Full stack web development with HTML, CSS, JavaScript, React, and Node.js.",
        instructor: "Alex Thompson",
        totalLessons: 7,
        completedLessons: 0,
        progress: 0,
        category: "webdev",
        lessons: [
            {
                lessonId: 1,
                lessonTitle: "HTML Fundamentals",
                youtubeVideoId: "u5KoWc1kG2c", // HTML Tutorial
                duration: 2700,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 2,
                lessonTitle: "CSS Basics and Selectors",
                youtubeVideoId: "y4gX2X9oNPI", // CSS Tutorial
                duration: 2700,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 3,
                lessonTitle: "CSS Flexbox Layout",
                youtubeVideoId: "y4gX2X9oNPI",
                duration: 2700,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 4,
                lessonTitle: "JavaScript Basics",
                youtubeVideoId: "W6NZfCO5SIk", // JavaScript Tutorial
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 5,
                lessonTitle: "DOM Manipulation",
                youtubeVideoId: "W6NZfCO5SIk",
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 6,
                lessonTitle: "React Fundamentals",
                youtubeVideoId: "W6NZfCO5SIk",
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 7,
                lessonTitle: "Node.js Introduction",
                youtubeVideoId: "W6NZfCO5SIk",
                duration: 3600,
                isCompleted: false,
                lastWatchedTime: 0
            }
        ]
    },
    {
        courseId: 5,
        courseTitle: "Data Structures & Algorithms",
        description: "Master essential data structures and algorithms. Learn arrays, linked lists, trees, graphs, sorting, and more.",
        instructor: "Dr. Robert Martinez",
        totalLessons: 8,
        completedLessons: 0,
        progress: 0,
        category: "computer-science",
        lessons: [
            {
                lessonId: 1,
                lessonTitle: "Introduction to Big O Notation",
                youtubeVideoId: "8hly31xKli0", // Big O Notation
                duration: 2400,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 2,
                lessonTitle: "Arrays and Dynamic Arrays",
                youtubeVideoId: "8hly31xKli0",
                duration: 3000,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 3,
                lessonTitle: "Linked Lists",
                youtubeVideoId: "8hly31xKli0",
                duration: 2700,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 4,
                lessonTitle: "Stacks and Queues",
                youtubeVideoId: "8hly31xKli0",
                duration: 2500,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 5,
                lessonTitle: "Hash Tables",
                youtubeVideoId: "8hly31xKli0",
                duration: 2800,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 6,
                lessonTitle: "Trees and Binary Search Trees",
                youtubeVideoId: "8hly31xKli0",
                duration: 3200,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 7,
                lessonTitle: "Graphs and Traversal Algorithms",
                youtubeVideoId: "8hly31xKli0",
                duration: 3500,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 8,
                lessonTitle: "Sorting Algorithms",
                youtubeVideoId: "8hly31xKli0",
                duration: 3100,
                isCompleted: false,
                lastWatchedTime: 0
            }
        ]
    },
    {
        courseId: 6,
        courseTitle: "AI & Machine Learning Basics",
        description: "Introduction to Artificial Intelligence and Machine Learning. Build your first AI models with Python.",
        instructor: "Dr. Lisa Anderson",
        totalLessons: 7,
        completedLessons: 0,
        progress: 0,
        category: "ai-ml",
        lessons: [
            {
                lessonId: 1,
                lessonTitle: "Introduction to AI and ML",
                youtubeVideoId: "i_LwzRVP7bg", // AI/ML Introduction
                duration: 2100,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 2,
                lessonTitle: "Python for Machine Learning",
                youtubeVideoId: "i_LwzRVP7bg",
                duration: 2400,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 3,
                lessonTitle: "Supervised Learning Fundamentals",
                youtubeVideoId: "i_LwzRVP7bg",
                duration: 2700,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 4,
                lessonTitle: "Linear Regression",
                youtubeVideoId: "i_LwzRVP7bg",
                duration: 2300,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 5,
                lessonTitle: "Classification Algorithms",
                youtubeVideoId: "i_LwzRVP7bg",
                duration: 2600,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 6,
                lessonTitle: "Neural Networks Basics",
                youtubeVideoId: "i_LwzRVP7bg",
                duration: 2900,
                isCompleted: false,
                lastWatchedTime: 0
            },
            {
                lessonId: 7,
                lessonTitle: "Building Your First ML Model",
                youtubeVideoId: "i_LwzRVP7bg",
                duration: 3200,
                isCompleted: false,
                lastWatchedTime: 0
            }
        ]
    }
];

// Get course by ID
export const getCourseById = (courseId) => {
    return mockCourses.find(course => course.courseId === parseInt(courseId));
};

// Get all courses
export const getAllCourses = () => {
    return mockCourses;
};

// Update lesson progress
export const updateLessonProgress = (courseId, lessonId, watchedTime, isCompleted) => {
    const course = mockCourses.find(c => c.courseId === parseInt(courseId));
    if (course) {
        const lesson = course.lessons.find(l => l.lessonId === lessonId);
        if (lesson) {
            lesson.lastWatchedTime = watchedTime;
            lesson.isCompleted = isCompleted;

            // Update course progress
            course.completedLessons = course.lessons.filter(l => l.isCompleted).length;
            course.progress = Math.round((course.completedLessons / course.totalLessons) * 100);

            return true;
        }
    }
    return false;
};

// Mark lesson as complete
export const markLessonComplete = (courseId, lessonId) => {
    return updateLessonProgress(courseId, lessonId, 0, true);
};

// Get next lesson
export const getNextLesson = (courseId, currentLessonId) => {
    const course = mockCourses.find(c => c.courseId === parseInt(courseId));
    if (course) {
        const currentIndex = course.lessons.findIndex(l => l.lessonId === currentLessonId);
        if (currentIndex >= 0 && currentIndex < course.lessons.length - 1) {
            return course.lessons[currentIndex + 1];
        }
    }
    return null;
};
