/*
 * Python Trace — Application Entry Point
 */

(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const PT = global.PythonTrace || {};
    const ExercisesUI = PT.ExercisesUI;
    const Navigation = PT.Navigation;
    const Data = PT.Data;

    if (!ExercisesUI || !Navigation || !Data) {
      return;
    }

    const topicContentEl = document.getElementById('topic-content');
    const exercisesFiltersEl = document.getElementById('exercises-filters');
    const exercisesListEl = document.getElementById('exercises-list');
    const exerciseDetailEl = document.getElementById('exercise-detail-content');
    const startBtn = document.getElementById('start-practising-btn');
    const topicSection = document.getElementById('topic-selection');

    if (startBtn && topicSection) {
      startBtn.addEventListener('click', function () {
        topicSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        topicSection.focus({ preventScroll: true });
      });
    }

    Navigation.init(function (route) {
      if (route.view === 'home') {
        document.title = 'Python Trace — Learn Python by Predicting What Code Does';
      } else if (route.view === 'topic') {
        ExercisesUI.renderTopicView(topicContentEl, route.topicSlug);
        const label = route.topicSlug.charAt(0).toUpperCase() + route.topicSlug.slice(1);
        document.title = 'Python ' + label + ' — Python Trace';
      } else if (route.view === 'exercises') {
        ExercisesUI.renderExercisesDirectory(exercisesFiltersEl, exercisesListEl);
        document.title = 'All Exercises — Python Trace';
      } else if (route.view === 'exercise') {
        ExercisesUI.renderExerciseDetail(exerciseDetailEl, route.exerciseId);
        const ex = Data.EXERCISES.find(function (e) {
          return e.id === route.exerciseId;
        });
        document.title = (ex ? '#' + ex.number + ' ' + ex.title : 'Exercise Not Found') + ' — Python Trace';
      }
    });
  });
})(window);
