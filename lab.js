// Curated examples. Python and Django outputs are previews of the code.
(() => {
  const examples = {
    python: {
      file: 'hello.py',
      code: 'def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("Developer"))',
      run: () => 'Hello, Developer!',
      label: 'Python output preview'
    },
    django: {
      file: 'views.py',
      code: 'from django.http import JsonResponse\n\ndef status(request):\n    return JsonResponse({\n        "status": "ready"\n    })',
      run: () => '{\n  "status": "ready"\n}',
      label: 'Django response preview'
    },
    javascript: {
      file: 'hello.js',
      code: 'const greet = name => `Hello, ${name}!`;\n\nconsole.log(greet("Developer"));',
      run: () => {
        const greet = name => `Hello, ${name}!`;
        return greet('Developer');
      },
      label: 'JavaScript output'
    }
  };
  const code = document.querySelector('#lab-code');
  const result = document.querySelector('#lab-result');
  const file = document.querySelector('#lab-file');
  let selected = 'python';
  function select(key) {
    selected = key;
    code.textContent = examples[key].code;
    file.textContent = examples[key].file;
    result.textContent = 'Press Run example to see the result.';
    document.querySelectorAll('[data-lab]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lab === key));
    });
  }
  document.querySelectorAll('[data-lab]').forEach(button => {
    button.addEventListener('click', () => select(button.dataset.lab));
  });
  document.querySelector('#run-example').addEventListener('click', () => {
    const example = examples[selected];
    result.textContent = example.label + '\n\n' + example.run();
  });
  select(selected);
})();
