import {lessons as loops} from "./loops.js";
import {sequenceLessons} from "./sequence-curriculum.js";
import {coreLessons} from "./core-curriculum.js";
import {allTopics,lessonRoute,moduleById,topicById} from "./topics.js";
const records = [...loops,...coreLessons,...sequenceLessons];
export const allLessons = allTopics.map(t=>records.find(l=>l.id===t.id));
export const lessonById = id => allLessons.find(l=>l.id===id);
export const moduleForLesson = id => moduleById(topicById(id)?.module);
export const lessonPath = id => "#/"+lessonRoute(id);
