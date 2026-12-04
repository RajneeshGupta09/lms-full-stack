
import Course from "../models/Course.js";
import { clerkClient } from "@clerk/express";

// Get All Courses
export const getAllCourse = async (req, res) => {
    try {
        const courses = await Course.find({ isPublished: true })
            .select('-courseContent -enrolledStudents')
            .lean();

        const coursesWithEducator = await Promise.all(
            courses.map(async (course) => {
                try {
                    const educator = await clerkClient.users.getUser(
                        course.educator
                    );

                    return {
                        ...course,
                        educator: {
                            name: `${educator.firstName || ''} ${educator.lastName || ''}`.trim()
                                || educator.username
                                || 'Educator'
                        }
                    };
                } catch (error) {
                    return {
                        ...course,
                        educator: { name: 'Educator' }
                    };
                }
            })
        );

        res.json({ success: true, courses: coursesWithEducator });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Course by Id
export const getCourseId = async (req, res) => {
    const { id } = req.params;

    try {
        const courseData = await Course.findById(id).lean();

        if (!courseData) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        try {
            const educator = await clerkClient.users.getUser(
                courseData.educator
            );

            courseData.educator = {
                name: `${educator.firstName || ''} ${educator.lastName || ''}`.trim()
                    || educator.username
                    || 'Educator'
            };
        } catch (error) {
            courseData.educator = { name: 'Educator' };
        }

        courseData.courseContent.forEach(chapter => {
            chapter.chapterContent.forEach(lecture => {
                if (!lecture.isPreviewFree) {
                    lecture.lectureUrl = "";
                }
            });
        });

        res.json({ success: true, courseData });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
