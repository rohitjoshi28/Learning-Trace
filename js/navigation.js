/*
 * Python Trace — Client-Side Hash Router & Navigation
 */

(function (global) {
  'use strict';

  const VIEW_IDS = {
    home: 'view-home',
    curriculum: 'view-curriculum',
    topic: 'view-topic',
    lesson: 'view-lesson',
    notes: 'view-notes',
    exercise: 'view-exercise'
  };

  function parseRoute(hash) {
    const clean = (hash || '').replace(/^#/, '').trim();
    if (!clean || clean === 'home') {
      return { view: 'home' };
    }
    if (clean === 'curriculum' || clean === 'learn') {
      return { view: 'curriculum' };
    }
    if (clean === 'notes' || clean.indexOf('notes/') === 0) {
      const sub = clean === 'notes' ? '' : clean.slice('notes/'.length);
      if (sub === 'pdf') {
        return { view: 'notes', mode: 'pdf' };
      }
      const parts = sub ? sub.split('/') : [];
      return {
        view: 'notes',
        mode: 'browse',
        categorySlug: parts[0] || null,
        noteId: parts[1] || null
      };
    }
    if (clean === 'loops' || clean === 'strings' || clean === 'lists') {
      return { view: 'topic', topicSlug: clean };
    }
    if (clean.indexOf('lesson/') === 0) {
      const parts = clean.slice('lesson/'.length).split('/');
      const topicSlug = parts[0] || '';
      const lessonId = decodeURIComponent(parts[1] || '');
      const stage = parts[2] ? decodeURIComponent(parts[2]) : null;
      return { view: 'lesson', topicSlug: topicSlug, lessonId: lessonId, stage: stage };
    }
    if (clean.indexOf('exercise/') === 0) {
      const id = decodeURIComponent(clean.slice('exercise/'.length));
      return { view: 'exercise', exerciseId: id };
    }
    return { view: 'home' };
  }

  function setActiveNav(route) {
    const activeKey =
      route.view === 'topic' || route.view === 'lesson'
        ? route.topicSlug
        : route.view;
    document.querySelectorAll('.nav-link').forEach(function (link) {
      const key = link.getAttribute('data-nav');
      if (key === activeKey) {
        link.setAttribute('aria-current', 'page');
        const nav = link.closest('.primary-nav');
        if (nav) {
          const item = link.getBoundingClientRect(), bounds = nav.getBoundingClientRect();
          if (item.left < bounds.left) nav.scrollLeft -= bounds.left - item.left + 8;
          else if (item.right > bounds.right) nav.scrollLeft += item.right - bounds.right + 8;
        }
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function showView(viewKey) {
    Object.keys(VIEW_IDS).forEach(function (key) {
      const el = document.getElementById(VIEW_IDS[key]);
      if (!el) return;
      if (key === viewKey) {
        el.removeAttribute('hidden');
        el.classList.add('is-active');
      } else {
        el.setAttribute('hidden', '');
        el.classList.remove('is-active');
      }
    });
  }

  function initNavigation(onRouteChange) {
    const scrollNav = document.getElementById('primary-nav');
    if (scrollNav) scrollNav.addEventListener('wheel', function (event) {
      if (scrollNav.scrollWidth <= scrollNav.clientWidth || event.deltaX || !event.deltaY) return;
      const atStart = scrollNav.scrollLeft <= 0;
      const atEnd = scrollNav.scrollLeft + scrollNav.clientWidth >= scrollNav.scrollWidth - 1;
      if ((event.deltaY < 0 && !atStart) || (event.deltaY > 0 && !atEnd)) {
        event.preventDefault();
        scrollNav.scrollLeft += event.deltaY;
      }
    }, { passive: false });
    const navToggle = document.getElementById('nav-toggle');
    const primaryNav = document.getElementById('primary-nav');

    function closeMobileNav() {
      if (primaryNav && navToggle) {
        primaryNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    }

    if (navToggle && primaryNav) {
      navToggle.addEventListener('click', function () {
        const isOpen = primaryNav.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    }

    document.addEventListener('click', function (event) {
      const link = event.target.closest('[data-nav]');
      if (!link) return;
      closeMobileNav();
    });

    function handleHashChange() {
      const route = parseRoute(global.location.hash);
      showView(route.view);
      setActiveNav(route);
      if (typeof onRouteChange === 'function') {
        onRouteChange(route);
      }
      global.scrollTo(0, 0);
    }

    global.addEventListener('hashchange', handleHashChange);
    handleHashChange();
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.Navigation = {
    init: initNavigation
  };
})(window);
