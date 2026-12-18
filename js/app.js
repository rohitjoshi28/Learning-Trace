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
    const curriculumContentEl = document.getElementById('curriculum-content');
    const lessonContentEl = document.getElementById('lesson-content');
    const notesContentEl = document.getElementById('notes-content');
    const exerciseDetailEl = document.getElementById('exercise-detail-content');

    // Navigation visibility follows the current route.
    let topicUnlocked = false;
    function setTopicUnlocked(unlocked) {
      topicUnlocked = Boolean(unlocked);
      document.body.classList.toggle('nav-state-initial', !topicUnlocked);
      document.body.classList.toggle('nav-state-learning', topicUnlocked);
    }

    // Each document starts at Home with navigation locked. Lesson progress lives separately.
    if (global.location.hash && global.location.hash !== '#home') {
      global.history.replaceState(null, '', global.location.pathname + global.location.search + '#home');
    }
    const skipLink = document.querySelector('.skip-link');
    const main = document.getElementById('main-content');
    if (skipLink && main) skipLink.addEventListener('click', function (event) {
      event.preventDefault();
      main.focus();
      main.scrollIntoView();
    });
    setTopicUnlocked(false);

    // Topic Selection Modal
    const startBtn = document.getElementById('start-learning-btn');
    const headerStartBtn = document.getElementById('header-start-btn');
    const modal = document.getElementById('topic-modal');
    const closeBtn = document.getElementById('topic-modal-close');
    const cancelBtn = document.getElementById('topic-modal-cancel');
    const continueBtn = document.getElementById('topic-modal-continue');
    const topicOptions = modal ? Array.from(modal.querySelectorAll('[data-modal-topic]')) : [];

    let selectedTopic = null;
    let lastTriggerBtn = startBtn;

    function openModal(triggerEl) {
      if (!modal) return;
      lastTriggerBtn = triggerEl || startBtn;
      selectedTopic = null;
      topicOptions.forEach(function (opt) {
        opt.classList.remove('is-selected');
        opt.setAttribute('aria-checked', 'false');
      });
      if (continueBtn) continueBtn.disabled = true;
      document.body.classList.add('modal-is-open');
      document.querySelectorAll('body > header, body > main, body > footer, body > .skip-link').forEach(function (el) { el.inert = true; });
      modal.removeAttribute('hidden');
      if (topicOptions[0]) topicOptions[0].focus();
    }

    let closing = false;
    function closeModal(immediate) {
      if (!modal || closing) return;
      function finish() {
        modal.setAttribute('hidden', '');
        document.body.classList.remove('modal-is-open');
        document.querySelectorAll('body > header, body > main, body > footer, body > .skip-link').forEach(function (el) { el.inert = false; });
        closing = false;
        if (lastTriggerBtn) lastTriggerBtn.focus();
      }
      const reduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (immediate === true || reduced || !modal.animate) { finish(); return; }
      closing = true;
      const animation = modal.animate([{opacity: 1}, {opacity: 0}], {duration: 120, easing: 'ease-out'});
      animation.finished.then(finish, finish);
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

    if (modal) {
      if (startBtn) {
        startBtn.addEventListener('click', function () {
          openModal(startBtn);
        });
      }
      if (headerStartBtn) {
        headerStartBtn.addEventListener('click', function () {
          openModal(headerStartBtn);
        });
      }
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          closeModal();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (modal.hasAttribute('hidden')) return;
        if (e.key === 'Tab') {
          const items = Array.from(modal.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]'));
          const first = items[0], last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        if (e.key === 'Escape') {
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
          setTopicUnlocked(true);
          closeModal(true);
          global.location.hash = '#' + target;
        });
      }
    }

    Navigation.init(function (route) {
      if (route.view === 'home') {
        const summary = LessonEngine.getProgressSummary();
        const count = document.getElementById('home-progress-count');
        const fill = document.getElementById('home-progress-fill');
        if (count) count.textContent = summary.completed + ' / ' + summary.total + ' lessons completed';
        const activities = document.getElementById('home-activity-count');
        if (activities) activities.textContent = summary.activitiesCompleted + ' / ' + summary.activitiesTotal + ' practice activities completed';
        if (fill) fill.style.width = (summary.activitiesTotal ? summary.activitiesCompleted / summary.activitiesTotal * 100 : 0) + '%';
        setTopicUnlocked(topicUnlocked);
        document.title = 'Learning Trace by Rohit Joshi';
      } else if (route.view === 'curriculum') {
        setTopicUnlocked(true);
        if (typeof LessonEngine.renderCurriculumExplorer === 'function') {
          LessonEngine.renderCurriculumExplorer(curriculumContentEl);
        }
        document.title = 'Curriculum — Learning Trace by Rohit Joshi';
      } else if (route.view === 'notes') {
        setTopicUnlocked(true);
        if (PT.NotesUI && typeof PT.NotesUI.renderNotesView === 'function') {
          PT.NotesUI.renderNotesView(notesContentEl, route);
        }
        document.title = (route.mode === 'pdf' ? 'Full Python Notes PDF' : 'Notes') + ' — Learning Trace by Rohit Joshi';
      } else if (route.view === 'topic') {
        setTopicUnlocked(true);
        LessonEngine.renderTopicCurriculum(topicContentEl, route.topicSlug);
        const label = route.topicSlug.charAt(0).toUpperCase() + route.topicSlug.slice(1);
        document.title = 'Python ' + label + ' — Learning Trace by Rohit Joshi';
      } else if (route.view === 'lesson') {
        setTopicUnlocked(true);
        LessonEngine.renderLesson(lessonContentEl, route.topicSlug, route.lessonId, route.stage);
        const lessonObj = PT.Curriculum && PT.Curriculum.LESSONS.find(function (l) {
          return l.topicSlug === route.topicSlug && l.id === route.lessonId;
        });
        document.title = (lessonObj ? lessonObj.title : 'Lesson') + ' — Learning Trace by Rohit Joshi';
      } else if (route.view === 'exercise') {
        setTopicUnlocked(true);
        ExercisesUI.renderExerciseDetail(exerciseDetailEl, route.exerciseId);
        const ex = Data.EXERCISES.find(function (e) {
          return e.id === route.exerciseId;
        });
        document.title = (ex ? '#' + ex.number + ' ' + ex.title : 'Exercise Not Found') + ' — Learning Trace by Rohit Joshi';
      }
    });
  });
})(window);
