import API from "./api";

export const storyService = {
    // ==================== STORY ====================
    createStory: (storyData) =>
        API.post("/stories", storyData),

    updateStory: (storyId, storyData) =>
        API.put(`/stories/${storyId}`, storyData),

    deleteStory: (storyId) =>
        API.delete(`/stories/${storyId}`),

    // ==================== CHAPTER ====================
    updateChapter: (chapterId, chapterData) =>
        API.put(`/stories/chapters/${chapterId}`, chapterData),

    deleteChapter: (chapterId) =>
        API.delete(`/stories/chapters/${chapterId}`),
};