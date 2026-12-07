import { get, post, withQuery } from "./client.js";

const publicGet = (path) => get(path, { auth: false });


export const getNews = (params) => publicGet(withQuery("/News", params));

export const getNewsDetail = (newsId) => publicGet(`/News/${newsId}`);

export const getNewsCategories = () => publicGet("/News/GetListNewsCategory");

export const addNewsLike = (newsId) => post(`/News/NewsLike/${newsId}`, {});

export const addNewsDislike = (newsId) => post(`/News/NewsDissLike/${newsId}`, {});

export const addNewsFavorite = (newsId) =>
  post(withQuery("/News/AddFavoriteNews", { NewsId: newsId }), {});