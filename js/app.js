/*
 * Python Trace — Application Entry Point & Topic Modal Controller
 */

(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const PT = global.PythonTrace || {};
    const ExercisesUI = PT.ExercisesUI;
    const LessonEngine = PT.LessonEngine;
    const Navigation = PT.Navigation;
    const Data = PT.Data;

    if (!ExercisesUI || !LessonEngine || !Navigation || !Data) {
      return;
    }

    const topicContentEl = document.getElementById('topic-content');
    const lessonContentEl = document.getElementById('lesson-content');
    const exerciseDetailEl = document.getElementById('exercise-detail-content');

    // Topic Selection Modal
    const startBtn = document.getElementById('start-learning-btn');
    const modal = document.getElementById('topic-modal');
    const closeBtn = document.getElementById('topic-modal-close');
    const cancelBtn = document.getElementById('topic-modal-cancel');
    const continueBtn = document.getElementById('topic-modal-continue');
    const topicOptions = modal ? Array.from(modal.querySelectorAll('[data-modal-topic]')) : [];

    let selectedTopic = null;

    function openModal() {
      if (!modal) return;
      selectedTopic = null;
      topicOptions.forEach(function (opt) {
        opt.classList.remove('is-selected');
        opt.setAttribute('aria-checked', 'false');
      });
      if (continueBtn) continueBtn.disabled = true;
      modal.removeAttribute('hidden');
      if (topicOptions[0]) topicOptions[0].focus();
    }

    function closeModal() {
      if (!modal) return;
      modal.setAttribute('hidden', '');
      if (startBtn) startBtn.focus();
    }

    function selectTopicOption(slug) {
      selectedTopic = slug;
      topicOptions.forEach(function (opt) {
        const match = opt.getAttribute('data-modal-topic') === slug;
        opt.classList.toggle('is-selected', match);
        opt.setAttribute('aria-checked', match ? 'true' : 'false');
      });
      if (continueBtn) continueBtn.disabled = !selectedTopic;
    }

    if (startBtn && modal) {
      startBtn.addEventListener('click', openModal);
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          closeModal();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !modal.hasAttribute('hidden')) {
          closeModal();
        }
      });

      topicOptions.forEach(function (opt, idx) {
        opt.addEventListener('click', function () {
          selectTopicOption(opt.getAttribute('data-modal-topic'));
        });
        opt.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault();
            const next = topicOptions[(idx + 1) % topicOptions.length];
            selectTopicOption(next.getAttribute('data-modal-topic'));
            next.focus();
          } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const prev = topicOptions[(idx - 1 + topicOptions.length) % topicOptions.length];
            selectTopicOption(prev.getAttribute('data-modal-topic'));
            prev.focus();
          }
        });
      });

      if (continueBtn) {
        continueBtn.addEventListener('click', function () {
          if (!selectedTopic) return;
          const target = selectedTopic;
          modal.setAttribute('hidden', '');
          global.location.hash = '#' + target;
        });
      }
    }

    Navigation.init(function (route) {
      if (route.view === 'home') {
        document.title = 'Python Trace — Learn Python Step by Step';
      } else if (route.view === 'topic') {
        LessonEngine.renderTopicCurriculum(topicContentEl, route.topicSlug);
        const label = route.topicSlug.charAt(0).toUpperCase() + route.topicSlug.slice(1);
        document.title = 'Python ' + label + ' — Python Trace';
      } else if (route.view === 'lesson') {
        LessonEngine.renderLesson(lessonContentEl, route.topicSlug, route.lessonId, route.stage);
        document.title = 'Lesson — Python Trace';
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
