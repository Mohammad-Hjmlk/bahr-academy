import { get, post, withQuery } from "./client.js";
import { getUser } from "../shared/account.js";

const newsAuthor = () => ({
  userId: getUser()?.data?.id || 0,
  userIpAddress: "0.0.0.0",
});

const courseComments = {
  getComments: (courseId) =>
    get(`/Course/GetCourseCommnets/${courseId}`, { auth: "optional" }),

  addComment: ({ targetId, title, describe }) =>
    post("/Course/AddCommentCourse", { CourseId:targetId, Title:title, Describe:describe, }, { multipart: true }),

  addReply: ({ targetId, parentId, title, describe }) =>
    post(
      "/Course/AddReplyCourseComment",
      {
        CourseId:targetId,
        CommentId:parentId,
        Title:title,
        Describe:describe,
      },
      { multipart: true }
    ),

  like: (commentId) =>
    post(withQuery("/Course/AddCourseCommentLike", { CourseCommandId: commentId }), {}),

  dislike: (commentId) =>
    post(withQuery("/Course/AddCourseCommentDissLike", { CourseCommandId: commentId }), {}),
};

const newsComments = {
  getComments: (newsId) =>
    get(withQuery("/News/GetNewsComments", { NewsId: newsId }), { auth: "optional" }),

  addComment: ({ targetId, title, describe }) =>
    post("/News/CreateNewsComment", {
      newsId: targetId,
      title,
      describe,
      ...newsAuthor(),
    }),

  addReply: ({ targetId, parentId, title, describe }) =>
    post("/News/CreateNewsReplyComment", {
      newsId: targetId,
      parentId,
      title,
      describe,
      ...newsAuthor(),
    }),

  like: (commentId) =>
    post(withQuery(`/News/CommentLike/${commentId}`, { LikeType: "like" }), {}),

  dislike: (commentId) =>
    post(withQuery(`/News/CommentLike/${commentId}`, { LikeType: "dislike" }), {}),
};

export const commentsApi = {
  course: courseComments,
  news: newsComments,
};