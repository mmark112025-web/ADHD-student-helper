const pageMap = {
  home: 'index.html',
  'task-one': 'task-one.html',
  'task-two': 'task-two.html',
  'task-three': 'task-three.html'
};

const currentPage = document.body.dataset.page;
const currentPath = pageMap[currentPage];

document.querySelectorAll('.site-nav a').forEach((link) => {
  const href = link.getAttribute('href');

  if (href === currentPath) {
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
  }
});

const footerNote = document.querySelector('#footer-note');

if (footerNote) {
  footerNote.textContent = `ADHD Student Helper - ${new Date().getFullYear()}`;
}

const focusTimer = document.querySelector('.focus-layout');

if (focusTimer) {
  const durationButtons = document.querySelectorAll('.duration-button');
  const taskInput = document.querySelector('#task-name');
  const modeTitle = document.querySelector('#mode-title');
  const timeLeft = document.querySelector('#time-left');
  const timerContext = document.querySelector('#timer-context');
  const sessionProgress = document.querySelector('#session-progress');
  const startPauseButton = document.querySelector('#start-pause');
  const resetButton = document.querySelector('#reset-timer');
  const finishButton = document.querySelector('#finish-session');
  const newBreakButton = document.querySelector('#new-break');
  const breakSuggestion = document.querySelector('#break-suggestion');
  const sessionStatus = document.querySelector('#session-status');
  const sessionDots = document.querySelectorAll('.session-dot');
  const badgeList = document.querySelectorAll('.badge');
  const pointsCount = document.querySelector('#points-count');

  const breakIdeas = [
    'Stand up and roll your shoulders for 30 seconds.',
    'Walk to get water, then take three slow breaths.',
    'Stretch your hands, wrists, and neck before sitting back down.',
    'Do ten gentle calf raises beside your chair.',
    'Look across the room and relax your eyes for one minute.',
    'Shake out your arms and reset your posture.'
  ];

  const state = {
    selectedMinutes: 10,
    mode: 'focus',
    secondsRemaining: 10 * 60,
    totalSeconds: 10 * 60,
    completedSessions: 0,
    points: 0,
    timerId: null,
    breakIndex: 0,
    earnedBadges: new Set()
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${minutes}:${String(remainder).padStart(2, '0')}`;
  };

  const currentTask = () => taskInput.value.trim() || 'your study task';

  const updateBadges = () => {
    badgeList.forEach((badge) => {
      badge.classList.toggle('locked', !state.earnedBadges.has(badge.dataset.badge));
    });
  };

  const updateDisplay = () => {
    const progress = ((state.totalSeconds - state.secondsRemaining) / state.totalSeconds) * 100;
    const task = currentTask();

    modeTitle.textContent = state.mode === 'focus' ? 'Focus Session' : 'Movement Break';
    timeLeft.textContent = formatTime(state.secondsRemaining);
    sessionProgress.style.width = `${Math.max(0, Math.min(progress, 100))}%`;
    pointsCount.textContent = state.points;
    sessionStatus.textContent = `${state.completedSessions} of 4 focus sessions completed.`;
    finishButton.textContent = state.mode === 'focus' ? 'Complete Session' : 'End Break';

    if (state.mode === 'focus') {
      timerContext.textContent = `Focus on ${task}. A 5-minute break is waiting after this session.`;
    } else {
      timerContext.textContent = `Break time. Try this: ${breakSuggestion.textContent}`;
    }

    sessionDots.forEach((dot, index) => {
      dot.classList.toggle('complete', index < state.completedSessions);
    });

    updateBadges();
  };

  const stopTimer = () => {
    window.clearInterval(state.timerId);
    state.timerId = null;
    startPauseButton.textContent = 'Start';
  };

  const setMode = (mode) => {
    state.mode = mode;
    state.totalSeconds = mode === 'focus' ? state.selectedMinutes * 60 : 5 * 60;
    state.secondsRemaining = state.totalSeconds;
    sessionProgress.style.width = '0%';
    updateDisplay();
  };

  const completeFocusSession = () => {
    stopTimer();
    state.completedSessions = Math.min(state.completedSessions + 1, 4);
    state.points += 10;
    state.earnedBadges.add('first');

    if (state.points >= 40) {
      state.earnedBadges.add('reset');
    }

    if (state.completedSessions >= 4) {
      state.earnedBadges.add('streak');
    }

    breakSuggestion.textContent = breakIdeas[state.breakIndex];

    if (state.completedSessions >= 4) {
      timerContext.textContent = 'Focus Streak badge earned. Take a real break before starting another round.';
    }

    setMode('break');
  };

  const completeBreak = () => {
    stopTimer();

    if (state.completedSessions >= 4) {
      state.completedSessions = 0;
    }

    setMode('focus');
  };

  const tick = () => {
    if (state.secondsRemaining > 0) {
      state.secondsRemaining -= 1;
      updateDisplay();
      return;
    }

    if (state.mode === 'focus') {
      completeFocusSession();
    } else {
      completeBreak();
    }
  };

  durationButtons.forEach((button) => {
    button.addEventListener('click', () => {
      durationButtons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      state.selectedMinutes = Number(button.dataset.minutes);
      stopTimer();
      setMode('focus');
    });
  });

  startPauseButton.addEventListener('click', () => {
    if (state.timerId) {
      stopTimer();
      updateDisplay();
      return;
    }

    startPauseButton.textContent = 'Pause';
    state.timerId = window.setInterval(tick, 1000);
    updateDisplay();
  });

  resetButton.addEventListener('click', () => {
    stopTimer();
    setMode(state.mode);
  });

  finishButton.addEventListener('click', () => {
    if (state.mode === 'focus') {
      completeFocusSession();
    } else {
      completeBreak();
    }
  });

  newBreakButton.addEventListener('click', () => {
    state.breakIndex = (state.breakIndex + 1) % breakIdeas.length;
    breakSuggestion.textContent = breakIdeas[state.breakIndex];
    updateDisplay();
  });

  taskInput.addEventListener('input', updateDisplay);

  updateDisplay();
}

const assignmentTool = document.querySelector('.breakdown-layout');

if (assignmentTool) {
  const assignmentInput = document.querySelector('#assignment-input');
  const breakdownButton = document.querySelector('#breakdown-button');
  const exampleButton = document.querySelector('#example-assignment');
  const clearButton = document.querySelector('#clear-steps');
  const stepList = document.querySelector('#step-list');
  const assignmentTitle = document.querySelector('#assignment-title');
  const breakdownStatus = document.querySelector('#breakdown-status');
  const breakdownProgress = document.querySelector('#breakdown-progress');
  const breakdownCount = document.querySelector('#breakdown-count');
  const nextStep = document.querySelector('#next-step');

  let currentSteps = [];

  const templates = {
    unitySidescroller: {
      priority: 10,
      keywords: ['unity', '2d unity', 'unity 2d', 'side scroller', 'sidescroller', 'platformer'],
      steps: [
        'Write a one-sentence game idea and list the player goal',
        'Create a new 2D Unity project',
        'Make folders for Scenes, Scripts, Sprites, Prefabs, and Materials',
        'Create a test level with ground platforms and a background',
        'Add a player object with Rigidbody2D and Collider2D',
        'Write or add a player movement script for running and jumping',
        'Set up the camera to follow the player',
        'Create collectible items or obstacles',
        'Add enemies, hazards, or pits for challenge',
        'Build a start point, finish point, and restart behavior',
        'Add UI for score, lives, or level progress',
        'Playtest the level and write down three fixes',
        'Polish controls, spacing, and difficulty',
        'Build or export the game for submission'
      ]
    },
    godotGame: {
      priority: 10,
      keywords: ['godot', 'gdscript', 'node2d', 'characterbody2d', 'godot game'],
      steps: [
        'Write a one-sentence game idea and list the player goal',
        'Create a new Godot project and choose a 2D scene',
        'Make folders for Scenes, Scripts, Sprites, Audio, and UI',
        'Create a Player scene with CharacterBody2D, CollisionShape2D, and Sprite2D',
        'Add a GDScript movement script for running and jumping',
        'Create a TileMap or simple platform scene for the first test level',
        'Add a Camera2D that follows the player',
        'Create coins, gems, or pickups with Area2D',
        'Add hazards or enemies with collision detection',
        'Add a start point, goal area, and restart behavior',
        'Create a simple UI scene for score, lives, or progress',
        'Playtest the level and write down three fixes',
        'Adjust jump height, speed, platform spacing, and difficulty',
        'Export or package the Godot project for submission'
      ]
    },
    gameProject: {
      priority: 5,
      keywords: ['game', 'video game', '2d game', 'side scroller', 'sidescroller', 'platformer'],
      steps: [
        'Write the game goal and win condition',
        'Choose the engine or tool you will use',
        'Sketch the player, level, obstacles, and ending',
        'Create the project and organize folders',
        'Build a tiny test level',
        'Add player movement and collision',
        'Add one obstacle or enemy',
        'Add one collectible or score rule',
        'Add a start, restart, and finish',
        'Playtest and list three changes',
        'Polish the controls and visuals',
        'Export or submit the game'
      ]
    },
    animalCellModel: {
      priority: 10,
      keywords: ['animal cell', 'cell model', 'cell organism', 'animal cell organism', 'cell project'],
      steps: [
        'Look up a labeled animal cell diagram',
        'List the required organelles from the rubric',
        'Choose a base for the cell membrane, such as a bowl, foam half-sphere, or poster board',
        'Pick materials for the nucleus, mitochondria, ribosomes, ER, Golgi body, cytoplasm, and cell membrane',
        'Sketch where each organelle will go before gluing anything',
        'Build the cell membrane and cytoplasm area first',
        'Add the nucleus and label it clearly',
        'Add mitochondria, ribosomes, endoplasmic reticulum, and Golgi body',
        'Create a small label card explaining what each organelle does',
        'Check that every required cell part is included',
        'Clean up glue, spelling, labels, and presentation details',
        'Practice explaining the model in 30 seconds'
      ]
    },
    coding: {
      priority: 4,
      keywords: ['code', 'coding', 'program', 'app', 'website', 'html', 'css', 'javascript', 'python', 'java'],
      steps: [
        'Write what the program should do in one sentence',
        'List the main features',
        'Sketch the screen or output',
        'Create the project files',
        'Build the smallest working version',
        'Add one feature at a time',
        'Test each feature with sample input',
        'Fix errors and clean up names',
        'Add comments where the code is confusing',
        'Run a final test and submit'
      ]
    },
    paper: {
      priority: 4,
      keywords: ['paper', 'essay', 'report', 'history', 'english', 'research'],
      steps: [
        'Pick topic',
        'Find 3 sources',
        'Create outline',
        'Write introduction',
        'Write body paragraphs',
        'Edit paper'
      ]
    },
    test: {
      priority: 4,
      keywords: ['test', 'exam', 'quiz', 'study'],
      steps: [
        'List the test topics',
        'Mark the hardest topic',
        'Review notes for 15 minutes',
        'Make 8 practice questions',
        'Take a short practice quiz',
        'Pack materials for test day'
      ]
    },
    reading: {
      priority: 4,
      keywords: ['read', 'reading', 'chapter', 'book', 'article'],
      steps: [
        'Preview headings',
        'Read 5 pages',
        'Write 3 key points',
        'Circle confusing parts',
        'Summarize the reading',
        'Review summary before class'
      ]
    },
    presentation: {
      priority: 4,
      keywords: ['presentation', 'slides', 'slideshow', 'powerpoint', 'speech'],
      steps: [
        'Write the main message',
        'List 3 to 5 supporting points',
        'Create a slide outline',
        'Add simple text to each slide',
        'Add images, charts, or examples',
        'Write speaker notes',
        'Practice out loud once',
        'Check timing and submit'
      ]
    },
    math: {
      priority: 4,
      keywords: ['math', 'algebra', 'geometry', 'calculus', 'equation', 'problem set'],
      steps: [
        'Read every problem once',
        'Circle the problems that look hardest',
        'Do one easy problem first',
        'Write formulas or rules needed',
        'Solve problems in small groups',
        'Check answers for skipped steps',
        'Ask for help on the hardest remaining problem',
        'Review and submit'
      ]
    },
    scienceLab: {
      priority: 4,
      keywords: ['lab', 'experiment', 'biology', 'chemistry', 'physics'],
      steps: [
        'Read the lab question',
        'List materials and variables',
        'Write a short hypothesis',
        'Set up the data table',
        'Complete the procedure step by step',
        'Record observations and measurements',
        'Make a graph or summary',
        'Write the conclusion',
        'Check formatting and submit'
      ]
    },
    creative: {
      priority: 4,
      keywords: ['poster', 'art', 'drawing', 'comic', 'story', 'design'],
      steps: [
        'Write the main idea',
        'Collect 2 or 3 references',
        'Make a rough sketch',
        'Choose colors or style',
        'Create the first draft',
        'Add details and labels',
        'Check the rubric',
        'Make final edits and submit'
      ]
    },
    project: {
      priority: 1,
      keywords: ['project', 'model', 'build', 'make', 'create'],
      steps: [
        'Define final goal',
        'Gather materials',
        'Make a rough plan',
        'Complete first small part',
        'Finish remaining parts',
        'Review and submit'
      ]
    },
    generic: {
      keywords: [],
      steps: [
      'Read the instructions',
      'Name the final thing you need to turn in',
      'List tools, websites, notes, or materials needed',
      'Break the work into 3 smaller parts',
      'Do the first 10-minute part',
      'Check the rubric or requirements',
      'Finish, review, and submit'
      ]
    }
  };

  const cleanAssignmentName = (assignment) => {
    return assignment
      .replace(/[.?!]/g, '')
      .replace(/^(make|create|build|do|complete|finish|write|prepare)\s+/i, '')
      .trim() || 'the assignment';
  };

  const makeGoalSteps = (assignment) => {
    const goal = cleanAssignmentName(assignment);

    return [
      `Write the final goal: ${goal}`,
      `Find one example or reference for ${goal}`,
      `List the parts, features, or requirements ${goal} must include`,
      `Choose the materials, tools, or software needed for ${goal}`,
      `Make a quick sketch or outline of ${goal}`,
      `Build the first visible piece of ${goal}`,
      `Add the next 2 or 3 important details`,
      `Compare ${goal} to the rubric or example`,
      `Fix missing pieces, unclear labels, or weak spots`,
      `Prepare ${goal} for turning in or presenting`
    ];
  };

  const makeModelSteps = (assignment) => {
    const model = cleanAssignmentName(assignment);

    return [
      `Find a clear reference picture for ${model}`,
      `List the parts that must appear in the model`,
      `Choose a base shape and main materials`,
      `Sketch where each part will go`,
      `Build the largest structure first`,
      `Add the smaller structures one at a time`,
      `Label each required part clearly`,
      `Write one short explanation for each label`,
      `Check the model against the assignment rubric`,
      `Clean up the model and practice explaining it`
    ];
  };

  const chooseTemplate = (assignment) => {
    const text = assignment.toLowerCase();
    const rankedTemplates = Object.values(templates)
      .filter((template) => template.keywords.length)
      .map((template) => {
        const score = template.keywords.reduce((total, keyword) => {
          return text.includes(keyword) ? total + keyword.split(' ').length : total;
        }, 0);

        return { score, priority: template.priority || 0, steps: template.steps };
      })
      .sort((a, b) => (b.score + b.priority) - (a.score + a.priority));

    if (rankedTemplates[0]?.score > 0) {
      return rankedTemplates[0].steps;
    }

    if (text.includes('model') || text.includes('diorama')) {
      return makeModelSteps(assignment);
    }

    if (text.includes('make') || text.includes('create') || text.includes('build')) {
      return makeGoalSteps(assignment);
    }

    return templates.generic.steps;
  };

  const updateBreakdownProgress = () => {
    const checkboxes = stepList.querySelectorAll('input[type="checkbox"]');
    const completed = [...checkboxes].filter((checkbox) => checkbox.checked).length;
    const total = checkboxes.length;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    const nextUnchecked = [...checkboxes].find((checkbox) => !checkbox.checked);

    breakdownProgress.style.width = `${percent}%`;
    breakdownCount.textContent = percent;
    breakdownStatus.textContent = total
      ? `${completed} of ${total} steps checked off.`
      : 'No steps yet.';

    nextStep.textContent = nextUnchecked
      ? nextUnchecked.nextElementSibling.textContent
      : total
        ? 'All steps complete. Nice work.'
        : 'Enter an assignment and break it down.';

    checkboxes.forEach((checkbox) => {
      checkbox.closest('.step-item').classList.toggle('complete', checkbox.checked);
    });
  };

  const renderSteps = (steps, assignment) => {
    currentSteps = steps;
    stepList.innerHTML = '';
    assignmentTitle.textContent = assignment || 'Your smaller steps';

    steps.forEach((step, index) => {
      const item = document.createElement('li');
      const checkbox = document.createElement('input');
      const label = document.createElement('label');
      const checkboxId = `breakdown-step-${index}`;

      item.className = 'step-item';
      checkbox.type = 'checkbox';
      checkbox.id = checkboxId;
      label.htmlFor = checkboxId;
      label.textContent = step;

      checkbox.addEventListener('change', updateBreakdownProgress);

      item.append(checkbox, label);
      stepList.append(item);
    });

    updateBreakdownProgress();
  };

  const breakDownAssignment = () => {
    const assignment = assignmentInput.value.trim() || 'Untitled assignment';
    const steps = chooseTemplate(assignment);
    renderSteps(steps, assignment);
  };

  breakdownButton.addEventListener('click', breakDownAssignment);

  exampleButton.addEventListener('click', () => {
    assignmentInput.value = 'Write a 5-page history paper.';
    breakDownAssignment();
  });

  clearButton.addEventListener('click', () => {
    assignmentInput.value = '';
    currentSteps = [];
    stepList.innerHTML = '';
    assignmentTitle.textContent = 'Your smaller steps';
    updateBreakdownProgress();
  });

  assignmentInput.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      breakDownAssignment();
    }
  });

  const sharedAssignment = new URLSearchParams(window.location.search).get('assignment');

  if (sharedAssignment) {
    assignmentInput.value = sharedAssignment;
  }

  renderSteps(chooseTemplate(assignmentInput.value), assignmentInput.value.trim());
}

const distractionTracker = document.querySelector('.tracker-layout');

if (distractionTracker) {
  const quickButtons = document.querySelectorAll('[data-distraction]');
  const customInput = document.querySelector('#custom-distraction');
  const daySelect = document.querySelector('#distraction-day');
  const timeSelect = document.querySelector('#distraction-time');
  const durationSelect = document.querySelector('#distraction-duration');
  const focusRange = document.querySelector('#focus-rating');
  const focusRatingLabel = document.querySelector('#focus-rating-label');
  const logButton = document.querySelector('#log-distraction');
  const sampleButton = document.querySelector('#load-sample-distractions');
  const clearButton = document.querySelector('#clear-distractions');
  const totalLogs = document.querySelector('#distraction-total');
  const topDistraction = document.querySelector('#top-distraction');
  const bestFocusTime = document.querySelector('#best-focus-time');
  const trendSummary = document.querySelector('#trend-summary');
  const totalDistractionTime = document.querySelector('#total-distraction-time');
  const logList = document.querySelector('#distraction-log');
  const distractionCanvas = document.querySelector('#distraction-chart');
  const focusCanvas = document.querySelector('#focus-time-chart');
  const weeklyCanvas = document.querySelector('#weekly-trend-chart');
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const times = ['Morning', 'Afternoon', 'Evening'];
  const trackerStorageKey = 'threeTasksDistractions';

  let selectedDistraction = 'Phone notification';
  let logs = [];

  const sampleLogs = [
    { name: 'Phone notification', day: 'Monday', time: 'Morning', focus: 4, duration: 30 },
    { name: 'Social media', day: 'Monday', time: 'Evening', focus: 2, duration: 90 },
    { name: 'Noise', day: 'Tuesday', time: 'Afternoon', focus: 3, duration: 30 },
    { name: 'Daydreaming', day: 'Wednesday', time: 'Afternoon', focus: 4, duration: 60 },
    { name: 'Phone notification', day: 'Wednesday', time: 'Evening', focus: 2, duration: 30 },
    { name: 'Hunger', day: 'Thursday', time: 'Morning', focus: 5, duration: 30 },
    { name: 'Social media', day: 'Friday', time: 'Evening', focus: 2, duration: 120 },
    { name: 'Noise', day: 'Saturday', time: 'Afternoon', focus: 3, duration: 60 },
    { name: 'Phone notification', day: 'Sunday', time: 'Morning', focus: 4, duration: 30 }
  ];

  const formatDuration = (minutes) => {
    const safeMinutes = Number(minutes) || 0;
    const hours = Math.floor(safeMinutes / 60);
    const remainder = safeMinutes % 60;
    const parts = [];

    if (hours) {
      parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
    }

    if (remainder) {
      parts.push(`${remainder} minutes`);
    }

    return parts.join(' ') || '0 minutes';
  };

  const formatShortDuration = (minutes) => {
    const safeMinutes = Number(minutes) || 0;

    if (safeMinutes < 60) {
      return `${safeMinutes}m`;
    }

    return `${Number((safeMinutes / 60).toFixed(1))}h`;
  };

  const saveLogs = () => {
    localStorage.setItem(trackerStorageKey, JSON.stringify(logs));
  };

  const countBy = (items, key) => {
    return items.reduce((counts, item) => {
      counts[item[key]] = (counts[item[key]] || 0) + 1;
      return counts;
    }, {});
  };

  const averageByTime = () => {
    return times.map((time) => {
      const matching = logs.filter((log) => log.time === time);
      const average = matching.length
        ? matching.reduce((total, log) => total + log.focus, 0) / matching.length
        : 0;

      return { label: time, value: Number(average.toFixed(1)) };
    });
  };

  const drawEmptyChart = (canvas, message) => {
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#52657f';
    context.font = '700 18px Arial';
    context.textAlign = 'center';
    context.fillText(message, canvas.width / 2, canvas.height / 2);
  };

  const drawBarChart = (canvas, data, maxValue, suffix = '') => {
    const context = canvas.getContext('2d');
    const padding = 44;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    const barGap = 14;
    const barWidth = data.length ? (chartWidth - barGap * (data.length - 1)) / data.length : 0;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = 'rgba(10, 42, 94, 0.18)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(padding, padding);
    context.lineTo(padding, canvas.height - padding);
    context.lineTo(canvas.width - padding, canvas.height - padding);
    context.stroke();

    data.forEach((item, index) => {
      const height = maxValue ? (item.value / maxValue) * chartHeight : 0;
      const x = padding + index * (barWidth + barGap);
      const y = canvas.height - padding - height;

      context.fillStyle = '#0a2a5e';
      context.fillRect(x, y, barWidth, height);
      context.fillStyle = '#10233f';
      context.font = '800 14px Arial';
      context.textAlign = 'center';
      context.fillText(`${item.value}${suffix}`, x + barWidth / 2, y - 8);
      context.fillStyle = '#52657f';
      context.font = '700 12px Arial';
      context.fillText(item.label, x + barWidth / 2, canvas.height - 16);
    });
  };

  const drawLineChart = (canvas, data, maxValue, valueFormatter = (value) => value) => {
    const context = canvas.getContext('2d');
    const padding = 44;
    const chartWidth = canvas.width - padding * 2;
    const chartHeight = canvas.height - padding * 2;
    const stepX = data.length > 1 ? chartWidth / (data.length - 1) : chartWidth;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = 'rgba(10, 42, 94, 0.18)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(padding, padding);
    context.lineTo(padding, canvas.height - padding);
    context.lineTo(canvas.width - padding, canvas.height - padding);
    context.stroke();

    context.strokeStyle = '#0a2a5e';
    context.lineWidth = 4;
    context.beginPath();

    data.forEach((item, index) => {
      const x = padding + index * stepX;
      const y = canvas.height - padding - (maxValue ? (item.value / maxValue) * chartHeight : 0);

      if (index === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    });

    context.stroke();

    data.forEach((item, index) => {
      const x = padding + index * stepX;
      const y = canvas.height - padding - (maxValue ? (item.value / maxValue) * chartHeight : 0);

      context.fillStyle = '#0a2a5e';
      context.beginPath();
      context.arc(x, y, 6, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#10233f';
      context.font = '800 13px Arial';
      context.textAlign = 'center';
      context.fillText(valueFormatter(item.value), x, y - 12);
      context.fillStyle = '#52657f';
      context.font = '700 12px Arial';
      context.fillText(item.label.slice(0, 3), x, canvas.height - 16);
    });
  };

  const updateTracker = () => {
    const distractionCounts = countBy(logs, 'name');
    const commonData = Object.entries(distractionCounts)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
    const focusData = averageByTime();
    const weeklyData = days.map((day) => ({
      label: day,
      value: logs
        .filter((log) => log.day === day)
        .reduce((total, log) => total + (Number(log.duration) || 30), 0)
    }));
    const top = commonData[0];
    const best = [...focusData].sort((a, b) => b.value - a.value)[0];
    const firstHalf = weeklyData.slice(0, 3).reduce((total, item) => total + item.value, 0);
    const secondHalf = weeklyData.slice(4).reduce((total, item) => total + item.value, 0);
    const totalMinutes = logs.reduce((total, log) => total + (Number(log.duration) || 30), 0);

    totalLogs.textContent = logs.length;
    topDistraction.textContent = top ? top.label : 'None yet';
    bestFocusTime.textContent = best?.value ? `${best.label} (${best.value}/5)` : 'None yet';
    totalDistractionTime.textContent = formatDuration(totalMinutes);
    trendSummary.textContent = logs.length
      ? secondHalf > firstHalf
        ? 'More time lost later in the week'
        : secondHalf < firstHalf
          ? 'Less time lost later in the week'
          : 'Steady across the week'
      : 'No trend yet';

    logList.innerHTML = '';
    logs.slice(-9).reverse().forEach((log) => {
      const item = document.createElement('li');
      const name = document.createElement('strong');
      const meta = document.createElement('span');

      name.textContent = log.name;
      meta.textContent = `${log.day} ${log.time} - ${formatDuration(log.duration || 30)} - focus ${log.focus}/5`;
      item.append(name, meta);
      logList.append(item);
    });

    if (!logs.length) {
      const empty = document.createElement('li');
      empty.innerHTML = '<strong>No distractions logged yet</strong><span>Log one or load the sample week to see charts.</span>';
      logList.append(empty);
      drawEmptyChart(distractionCanvas, 'No distraction data yet');
      drawEmptyChart(focusCanvas, 'No focus data yet');
      drawEmptyChart(weeklyCanvas, 'No weekly time trend yet');
      return;
    }

    drawBarChart(distractionCanvas, commonData, Math.max(...commonData.map((item) => item.value)));
    drawBarChart(focusCanvas, focusData, 5, '/5');
    drawLineChart(
      weeklyCanvas,
      weeklyData,
      Math.max(30, ...weeklyData.map((item) => item.value)),
      formatShortDuration
    );
  };

  const setSelectedDistraction = (value) => {
    selectedDistraction = value;
    quickButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.distraction === value);
    });
  };

  quickButtons.forEach((button) => {
    button.addEventListener('click', () => {
      customInput.value = '';
      setSelectedDistraction(button.dataset.distraction);
    });
  });

  customInput.addEventListener('input', () => {
    if (customInput.value.trim()) {
      selectedDistraction = customInput.value.trim();
      quickButtons.forEach((button) => button.classList.remove('active'));
    }
  });

  focusRange.addEventListener('input', () => {
    focusRatingLabel.textContent = focusRange.value;
  });

  logButton.addEventListener('click', () => {
    const name = customInput.value.trim() || selectedDistraction;
    logs.push({
      name,
      day: daySelect.value,
      time: timeSelect.value,
      duration: Number(durationSelect.value),
      focus: Number(focusRange.value)
    });
    customInput.value = '';
    saveLogs();
    updateTracker();
  });

  sampleButton.addEventListener('click', () => {
    logs = sampleLogs.map((log) => ({ ...log }));
    saveLogs();
    updateTracker();
  });

  clearButton.addEventListener('click', () => {
    logs = [];
    saveLogs();
    updateTracker();
  });

  const savedLogs = JSON.parse(localStorage.getItem(trackerStorageKey) || '[]');
  logs = Array.isArray(savedLogs) ? savedLogs : [];
  focusRatingLabel.textContent = focusRange.value;
  updateTracker();
}
