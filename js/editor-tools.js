/* Editing helpers for the existing Python textarea. */
(function (global) {
  'use strict';

  function edit(value, start, end, key, shift) {
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const prefix = value.slice(lineStart, start);
    function replace(from, to, text, selectionStart, selectionEnd) {
      return {
        value: value.slice(0, from) + text + value.slice(to),
        start: selectionStart,
        end: selectionEnd
      };
    }
    if (key === 'Enter') {
      const indent = (prefix.match(/^ */) || [''])[0];
      const extra = prefix.trimEnd().endsWith(':') ? '    ' : '';
      const inserted = '\n' + indent + extra;
      return replace(start, end, inserted, start + inserted.length, start + inserted.length);
    }
    if (key === 'Backspace' && start === end && start > lineStart && /^ +$/.test(prefix)) {
      const remove = prefix.length % 4 || 4;
      return replace(start - remove, start, '', start - remove, start - remove);
    }
    if (key !== 'Tab') return null;
    if (!shift && start === end) return replace(start, end, '    ', start + 4, start + 4);
    const selectionEnd = end > start && value[end - 1] === '\n' ? end - 1 : end;
    const selected = value.slice(lineStart, selectionEnd);
    const changed = selected.split('\n').map(function (line) {
      return shift ? line.replace(/^ {1,4}|^\t/, '') : '    ' + line;
    }).join('\n');
    if (start === end) {
      const cursor = Math.max(lineStart, start + changed.length - selected.length);
      return replace(lineStart, selectionEnd, changed, cursor, cursor);
    }
    return replace(lineStart, selectionEnd, changed, lineStart, lineStart + changed.length + (end - selectionEnd));
  }

  function diagnosticMarkup(code, diagnostic, escape) {
    if (!diagnostic || !diagnostic.line) return '';
    return code.split('\n').map(function (line, index) {
      if (index !== diagnostic.line - 1) return escape(line);
      const chars = Array.from(line);
      const start = Math.min(chars.length, Math.max(0, (diagnostic.column || 1) - 1));
      const end = Math.max(start + 1, Math.min(chars.length, (diagnostic.endColumn || 0) - 1));
      const marked = chars.slice(start, end).join('') || ' ';
      return escape(chars.slice(0, start).join('')) + '<span class="impl-error-underline">' +
        escape(marked) + '</span>' + escape(chars.slice(end).join(''));
    }).join('\n') + '\n ';
  }

  global.PythonTrace = global.PythonTrace || {};
  global.PythonTrace.EditorTools = { edit: edit, diagnosticMarkup: diagnosticMarkup };
})(window);
