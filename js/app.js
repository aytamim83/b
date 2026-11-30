(function () {
  const $ = function (selector, root) { return (root || document).querySelector(selector); };
  const $$ = function (selector, root) { return Array.from((root || document).querySelectorAll(selector)); };
  const KEYS = { theme: "codebug-theme", progress: "codebug-progress", challenges: "codebug-challenges", recent: "codebug-recent", playground: "codebug-playground", playgroundLanguage: "codebug-playground-language", level: "bugnex-experience-level", explanation: "bugnex-explanation-language", growth: "bugnex-growth-summary" };
  const levelDescriptions = {
    beginner: "Start with clear syntax clues, simple explanations, and suggested next steps.",
    intermediate: "Add logic, array-boundary, and loop-tracing hints to the syntax checks.",
    advanced: "Include pointer and nested-loop performance signals. These remain static heuristics.",
    professional: "Show all checks, including advisory security and maintainability signals—not a full audit."
  };
  const topicList = [
    ["⌘", "Syntax errors", "Syntax errors break the grammar rules of a language. The compiler or interpreter usually points near the problem, though the true cause can be on the line above.", "Read the first useful diagnostic, then inspect the line before it too."],
    ["↗", "Logical errors", "A logical error lets a program run but makes it produce the wrong result. The code is valid; the algorithm or condition needs another look.", "Trace a small input by hand and compare each step with what you expect."],
    ["⚡", "Runtime errors", "Runtime errors happen while a program is running, such as dividing by zero, indexing beyond an array, or dereferencing a null pointer.", "Check input assumptions, bounds, and values right before the failing operation."],
    ["x", "Variables", "Variables name values that a program can read and update. Types, scope, initialization, and clear naming all influence how safely they behave.", "Initialize values deliberately and keep each variable's scope as small as practical."],
    ["↻", "Loops", "Loops repeat work while a condition holds or over a sequence. Wrong bounds and conditions can skip work or repeat forever.", "Check the first iteration, the last intended iteration, and what changes each time."],
    ["ƒ", "Functions", "Functions package work behind a name and a clear input/output contract. Parameters, return values, scope, and call sites must agree.", "State what each function receives, changes, and returns before implementing it."],
    ["▦", "Arrays", "Arrays store ordered values, commonly starting at index zero. Their valid indices run from zero up to, but not including, their length.", "For an array of n items, the last valid index is n - 1."],
    ["⌁", "Pointers", "Pointers store memory addresses. In C and C++, using an invalid, uninitialized, or expired address can cause undefined behavior.", "Know what an address points to, how long that object lives, and who owns it."],
    ["⤺", "Recursion", "A recursive function solves a problem by calling itself on a smaller case. Every call path needs progress toward a base case.", "Identify the base case and verify that each recursive step makes the input smaller."]
  ];
  const topicKeys = ["syntax-errors", "logical-errors", "runtime-errors", "variables", "loops", "functions", "arrays", "pointers", "recursion"];
  const readList = function (key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  };
  const esc = function (value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  };
  const languageLabel = function (key) {
    return { c: "C", cpp: "C++", python: "Python", java: "Java" }[key] || key;
  };
  const playgroundStarters = {
    c: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, world!\\n");\n    return 0;\n}',
    cpp: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, world!" << std::endl;\n    return 0;\n}',
    python: 'def main():\n    print("Hello, world!")\n\n\nif __name__ == "__main__":\n    main()',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, world!");\n    }\n}'
  };
  const legacyPlaygroundStarter = '# Start writing something interesting...\n\n' +
    'def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("world"))';
  let completedTopics = readList(KEYS.progress);
  let completedChallenges = readList(KEYS.challenges);
  let recentSearches = readList(KEYS.recent);
  let currentChallenge = 0;
  let playgroundModified = false;

  function toast(message, type) {
    const region = $("#toast-region");
    const node = document.createElement("div");
    node.className = "toast " + (type || "");
    node.textContent = message;
    region.appendChild(node);
    window.setTimeout(function () { node.classList.add("toast-out"); window.setTimeout(function () { node.remove(); }, 260); }, 2800);
  }
  window.BugNexToast = toast;

  function progressionSnapshot() {
    const user = window.BugnexAuth && window.BugnexAuth.getUser();
    return user && window.BugNexProgression ? window.BugNexProgression.getSnapshot(user.id) : null;
  }

  function showView(name) {
    const view = $("#view-" + name) ? name : "dashboard";
    const cloudOnlyViews = ["account"];
    if (cloudOnlyViews.includes(view)) {
      location.hash = "dashboard";
      toast("This account feature is disabled in local-only mode.");
      return;
    }
    if (view === "history" && window.BugnexAuth && !window.BugnexAuth.getLocalProfile()) {
      window.BugnexAuth.openModal();
    }
    $$(".view-panel").forEach(function (panel) { panel.classList.toggle("active", panel.id === "view-" + view); });
    $$("[data-view]").forEach(function (link) {
      const active = link.dataset.view === view;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    $("#current-page").textContent = $("#view-" + view).dataset.title;
    $("#sidebar").classList.remove("open");
    $("#menu-toggle").setAttribute("aria-label", "Open navigation");
    if (view === "library") renderLibrary();
    if (view === "learning") renderLearning();
    if (view === "challenges") renderChallenge();
    if (view === "dashboard" && window.BugNexDashboard) window.BugNexDashboard.loadDashboard();
    if ((view === "dashboard" || view === "progression") && window.BugNexProgression) window.BugNexProgression.load();
    if (view === "bug-reports" && window.BugNexBugReports) window.BugNexBugReports.load();
    if (view === "progression" && window.BugNexProgression) window.BugNexProgression.renderProfile();
    if (view === "account" && window.BugNexDashboard) window.BugNexDashboard.loadAccount().catch(function (error) { toast(error.message || "Could not load account.", "warning"); });
    if (view === "history" && window.BugNexHistory) window.BugNexHistory.loadHistory();
    if (view === "quiz-history" && window.BugNexDashboard) window.BugNexDashboard.loadQuizHistory();
    if (view === "leaderboard" && window.BugNexLeaderboard) window.BugNexLeaderboard.loadLeaderboard();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addRecent(query) {
    const term = query.trim();
    if (!term) return;
    recentSearches = [term].concat(recentSearches.filter(function (item) { return item.toLowerCase() !== term.toLowerCase(); })).slice(0, 5);
    localStorage.setItem(KEYS.recent, JSON.stringify(recentSearches));
    renderRecent();
  }

  function renderRecent() {
    const target = $("#recent-searches");
    if (!recentSearches.length) {
      target.innerHTML = '<p class="empty-state">Your recent searches will show up here.</p>';
      return;
    }
    target.innerHTML = recentSearches.map(function (item) {
      return '<button class="recent-item" data-recent="' + esc(item) + '"><span class="recent-search-icon">⌕</span><span>' + esc(item) + '</span><i>↗</i></button>';
    }).join("");
    $$(".recent-item", target).forEach(function (button) {
      button.addEventListener("click", function () {
        $("#library-search").value = button.dataset.recent;
        location.hash = "library";
        renderLibrary();
      });
    });
  }

  function renderStats() {
    $("#library-count").textContent = window.ERROR_LIBRARY.length;
    $("#library-total").textContent = window.ERROR_LIBRARY.length;
    const progression = progressionSnapshot();
    const user = window.BugnexAuth && window.BugnexAuth.getUser();
    const learningCount = user && progression ? progression.completed_learning_activities : completedTopics.length;
    const challengeCount = user && progression ? progression.completed_challenges : completedChallenges.length;
    $("#learning-pill").textContent = learningCount + " / " + topicList.length + " completed";
    $("#challenge-score").textContent = challengeCount;
    renderGrowthReport();
  }

  function readGrowthSummary() {
    try {
      const summary = JSON.parse(localStorage.getItem(KEYS.growth) || "{}");
      return summary && typeof summary === "object" ? summary : {};
    } catch (error) {
      return {};
    }
  }

  function renderGrowthReport() {
    const summary = readGrowthSummary();
    const reviewCount = Number(summary.reviews) || 0;
    const languages = summary.languages && typeof summary.languages === "object" ? Object.keys(summary.languages).length : 0;
    $("#growth-metrics").innerHTML =
      '<div><strong>' + reviewCount + '</strong><span>local code reviews</span></div>' +
      '<div><strong>' + languages + '</strong><span>languages explored</span></div>' +
      '<div><strong>' + completedChallenges.length + '</strong><span>challenges solved</span></div>' +
      '<div><strong>' + completedTopics.length + '/' + topicList.length + '</strong><span>learning topics completed</span></div>';
    const guidance = completedTopics.length < topicList.length
      ? "Suggested next step: explore a learning topic you have not marked complete yet."
      : completedChallenges.length < window.DEBUG_CHALLENGES.length
        ? "Suggested next step: try another arena challenge and explain the bug in your own words."
        : "Great consistency. Try a new language or a more advanced debugging challenge.";
    $("#growth-guidance").textContent = guidance;
  }

  function saveLocalQuizAttempt(challenge, correct) {
    try {
      const raw = localStorage.getItem("bugnex-quiz-attempts");
      const attempts = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(attempts)) throw new Error("Saved quiz history has an invalid format.");
      const completedAt = new Date().toISOString();
      attempts.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
        category: challenge.language + " · " + (challenge.level || "Beginner") + " challenge",
        total_questions: 1,
        correct_answers: correct ? 1 : 0,
        score: correct ? 100 : 0,
        completed_at: completedAt
      });
      localStorage.setItem("bugnex-quiz-attempts", JSON.stringify(attempts.slice(-100)));
      window.dispatchEvent(new CustomEvent("bugnex-local-activity-updated"));
      renderStats();
    } catch (error) {
      toast(error.message || "Could not save this local quiz attempt.", "warning");
    }
  }

  function renderLibrary() {
    const query = $("#library-search").value.trim().toLowerCase();
    const lang = $("#language-filter").value;
    const entries = window.ERROR_LIBRARY.filter(function (entry) {
      const content = [entry.name, entry.languageName, entry.explanation, entry.prevent, entry.incorrect].join(" ").toLowerCase();
      return (lang === "all" || entry.language === lang) && (!query || content.includes(query));
    });
    $("#results-count").textContent = entries.length + (entries.length === 1 ? " error" : " errors");
    $("#error-grid").classList.toggle("hidden", !entries.length);
    $("#no-results").classList.toggle("hidden", !!entries.length);
    $("#error-grid").innerHTML = entries.map(function (entry) {
      return '<article class="error-card panel"><div class="error-card-top"><span class="language-tag lang-' + entry.language + '">' + esc(entry.languageName) + '</span><button class="copy-example" data-copy="' + esc(entry.corrected) + '" title="Copy corrected example" aria-label="Copy corrected example">▣</button></div><h3>' + esc(entry.name) + '</h3><p>' + esc(entry.explanation) + '</p><details class="error-details"><summary>See example and prevention <span>＋</span></summary><div class="example-block"><small>INCORRECT</small><pre><code>' + esc(entry.incorrect) + '</code></pre></div><div class="example-block correct"><small>BETTER APPROACH</small><pre><code>' + esc(entry.corrected) + '</code></pre></div><p class="prevent-copy"><strong>Prevent it:</strong> ' + esc(entry.prevent) + '</p></details></article>';
    }).join("");
  }

  function renderLearning() {
    $("#learning-grid").innerHTML = topicList.map(function (topic, index) {
      const done = completedTopics.includes(index);
      return '<article class="learning-card panel"><div class="lesson-icon">' + topic[0] + '</div><h3>' + topic[1] + '</h3><p>' + topic[2] + '</p><div class="try-this"><strong>Try this:</strong> ' + topic[3] + '</div><button class="lesson-button ' + (done ? "done" : "") + '" data-topic="' + index + '">' + (done ? "✓ Completed · mark again" : "Mark as learned") + '</button></article>';
    }).join("");
    $$(".lesson-button").forEach(function (button) {
      button.addEventListener("click", function () {
        const index = Number(button.dataset.topic);
        const wasDone = completedTopics.includes(index);
        completedTopics = wasDone ? completedTopics.filter(function (item) { return item !== index; }) : completedTopics.concat(index);
        localStorage.setItem(KEYS.progress, JSON.stringify(completedTopics));
        const learningHistory = readList("codebug-learning-history").filter(function (item) { return item.topic_index !== index; });
        if (!wasDone) learningHistory.push({ topic_index: index, completed_at: new Date().toISOString() });
        localStorage.setItem("codebug-learning-history", JSON.stringify(learningHistory));
        window.dispatchEvent(new CustomEvent("bugnex-local-activity-updated"));
        renderLearning();
        renderStats();
        const user = window.BugnexAuth && window.BugnexAuth.getUser();
        if (!wasDone && user && window.BugNexProgression) {
          window.BugNexProgression.completeLearningTopic(topicKeys[index]).then(function (result) {
            if (result && result.xp_awarded > 0) toast("Learning milestone saved · +" + result.xp_awarded + " XP.");
          }).catch(function (error) {
            toast("Saved on this device; account XP was not awarded. " + (error.message || ""), "warning");
          });
        }
      });
    });
  }

  function renderChallenge() {
    const challenge = window.DEBUG_CHALLENGES[currentChallenge];
    const user = window.BugnexAuth && window.BugnexAuth.getUser();
    const progression = progressionSnapshot();
    const done = user
      ? !!(progression && progression.completed_challenge_keys.includes(challenge.id))
      : completedChallenges.includes(challenge.id);
    $("#challenge-container").innerHTML = '<article class="panel challenge-card"><div class="challenge-top"><div class="challenge-tags"><span class="language-tag lang-' + challenge.language.toLowerCase().replace("+", "p") + '">' + esc(challenge.language) + '</span><span class="difficulty-tag">' + esc(challenge.level || "Beginner") + '</span></div><span>CHALLENGE ' + (currentChallenge + 1) + ' <i>/ ' + window.DEBUG_CHALLENGES.length + '</i></span></div><h2>Find the bug.</h2><p>' + esc(challenge.question) + '</p><pre class="challenge-code"><code>' + esc(challenge.code) + '</code></pre><div class="answer-options">' + challenge.options.map(function (option, index) {
      return '<button class="answer-option" data-answer="' + index + '"' + (done ? " disabled" : "") + '><span class="option-letter">' + String.fromCharCode(65 + index) + '</span>' + esc(option) + '</button>';
    }).join("") + '</div><div id="challenge-feedback"></div><div class="challenge-footer"><span>' + (done ? "✓ Already completed" : "Choose the best answer to continue") + '</span><button class="button button-secondary" id="next-challenge">' + (currentChallenge === window.DEBUG_CHALLENGES.length - 1 ? "Start over" : "Next challenge") + ' →</button></div></article>';
    if (done) showChallengeFeedback(true, challenge);
    $$(".answer-option").forEach(function (button) {
      button.addEventListener("click", function () {
        const correct = Number(button.dataset.answer) === challenge.answer;
        saveLocalQuizAttempt(challenge, correct);
        if (correct && !user && !completedChallenges.includes(challenge.id)) {
          completedChallenges = completedChallenges.concat(challenge.id);
          localStorage.setItem(KEYS.challenges, JSON.stringify(completedChallenges));
          const history = readList("codebug-challenge-history").filter(function (item) { return item.challenge_id !== challenge.id; });
          history.push({ challenge_id: challenge.id, completed_at: new Date().toISOString() });
          localStorage.setItem("codebug-challenge-history", JSON.stringify(history));
          window.dispatchEvent(new CustomEvent("bugnex-local-activity-updated"));
          renderStats();
        }
        if (user) {
          window.BugnexAuth.submitQuiz({
            category: "Debugging Challenge",
            totalQuestions: 1,
            correctAnswers: correct ? 1 : 0
          }).then(function (saveResult) {
            if (saveResult && saveResult.error) toast(saveResult.error.message || "Could not save quiz result.", "warning");
          }).catch(function (error) {
            toast(error.message || "Could not save quiz result.", "warning");
          });
          if (correct && window.BugNexProgression) {
            window.BugNexProgression.completeChallenge(challenge.id, Number(button.dataset.answer)).then(function (result) {
              if (result && result.xp_awarded > 0) toast("Challenge verified · +" + result.xp_awarded + " XP.");
            }).catch(function (error) {
              toast("Challenge solved, but account XP could not be verified. " + (error.message || ""), "warning");
            });
          }
        }
        $$(".answer-option").forEach(function (option) { option.disabled = true; });
        button.classList.add(correct ? "answer-correct" : "answer-wrong");
        const correctButton = $('.answer-option[data-answer="' + challenge.answer + '"]');
        if (!correct) correctButton.classList.add("answer-correct");
        showChallengeFeedback(correct, challenge);
        $("#challenge-container .challenge-footer span").textContent = correct ? "Nice work — challenge completed!" : "Good try — take a look at the explanation.";
      });
    });
    $("#next-challenge").addEventListener("click", function () {
      currentChallenge = currentChallenge === window.DEBUG_CHALLENGES.length - 1 ? 0 : currentChallenge + 1;
      renderChallenge();
    });
  }

  function showChallengeFeedback(correct, challenge) {
    $("#challenge-feedback").innerHTML = '<div class="challenge-feedback ' + (correct ? "success" : "review") + '"><strong>' + (correct ? "That’s it!" : "Not quite — here’s the clue.") + '</strong><p>' + esc(challenge.explanation) + '</p></div>';
  }

  function updateGutter(textarea, gutter, count) {
    const lines = Math.max(8, textarea.value.split("\n").length);
    gutter.innerHTML = Array.from({ length: lines }, function (_, index) { return index + 1; }).join("<br>");
    gutter.scrollTop = textarea.scrollTop;
    count.textContent = textarea.value.length + (textarea.value.length === 1 ? " character" : " characters");
  }

  function setupEditor(textareaId, gutterId, countId) {
    const textarea = $("#" + textareaId);
    textarea.addEventListener("input", function () {
      updateGutter(textarea, $("#" + gutterId), $("#" + countId));
      if (textareaId === "playground-code") {
        playgroundModified = true;
        $("#playground-status").textContent = "Saving…";
        window.clearTimeout(textarea.saveTimer);
        textarea.saveTimer = window.setTimeout(function () {
          localStorage.setItem(KEYS.playground, textarea.value);
          $("#playground-status").textContent = "All changes saved";
        }, 300);
      }
    });
    textarea.addEventListener("scroll", function () { $("#" + gutterId).scrollTop = textarea.scrollTop; });
    updateGutter(textarea, $("#" + gutterId), $("#" + countId));
  }

  function renderCodeWalkthrough(code) {
    const sourceLines = code.split(/\r?\n/).slice(0, 200);
    let activeLine = 0;
    const truncated = code.split(/\r?\n/).length > sourceLines.length;
    return '<article class="panel code-walkthrough"><div class="panel-heading"><div><p class="eyebrow">CODE FLOW VISUALIZER</p><h2>Step through the source</h2><p class="walkthrough-disclaimer">This source-only view does not evaluate expressions or show runtime values. See the execution result above.</p></div><span class="local-badge"><i></i> SOURCE ONLY</span></div>' +
      '<div class="walkthrough-current"><small id="walkthrough-position"></small><pre id="walkthrough-current-line"></pre></div>' +
      '<div class="walkthrough-controls"><button class="small-button" id="walkthrough-previous" type="button">← Previous line</button><button class="small-button" id="walkthrough-next" type="button">Next line →</button></div>' +
      '<ol class="walkthrough-lines" id="walkthrough-lines">' + sourceLines.map(function (line, index) {
        return '<li><button type="button" data-walk-line="' + index + '" aria-label="Show source line ' + (index + 1) + '">' + esc(line || " ") + '</button></li>';
      }).join("") + '</ol>' + (truncated ? '<p class="walkthrough-disclaimer">Showing the first 200 lines to keep the visualizer responsive.</p>' : "") + '</article>';
  }

  function showWalkthroughLine(index, lines) {
    const activeLine = Math.max(0, Math.min(lines.length - 1, index));
    $("#walkthrough-position").textContent = "SOURCE LINE " + (activeLine + 1) + " OF " + lines.length + " · NO RUNTIME VALUES";
    $("#walkthrough-current-line").textContent = lines[activeLine] || " ";
    $$("#walkthrough-lines li").forEach(function (item, itemIndex) {
      item.classList.toggle("active", itemIndex === activeLine);
      if (itemIndex === activeLine) item.querySelector("button").setAttribute("aria-current", "step");
      else item.querySelector("button").removeAttribute("aria-current");
    });
    $("#walkthrough-previous").disabled = activeLine === 0;
    $("#walkthrough-next").disabled = activeLine === lines.length - 1;
    return activeLine;
  }

  function renderAnalysisResult(result, code, language) {
    const output = $("#debug-results");
    const isBangla = localStorage.getItem(KEYS.explanation) === "bn";
    const findings = result.findings;
    const findingCards = findings.map(function (finding) {
      const banglaMode = isBangla;
      const certainty = finding.certainty === "detected"
        ? (banglaMode ? "DETECTED PATTERN · নিয়মে ধরা পড়েছে" : "DETECTED PATTERN")
        : (banglaMode ? "POTENTIAL ISSUE · সম্ভাব্য সমস্যা" : "POTENTIAL ISSUE");
      return '<article class="finding-card panel ' + (finding.certainty === "detected" ? "finding-detected" : "finding-potential") + '"><div class="finding-marker"><span>!</span><small>LINE ' + finding.line + '</small></div><div><div class="finding-status">' + certainty + ' · ' + esc(finding.level.toUpperCase()) + '</div><h3>' + esc(finding.title) + '</h3><p>' + esc(banglaMode ? finding.banglaExplanation : finding.explanation) + '</p><div class="suggestion"><strong>' + (banglaMode ? "পরামর্শ" : "SUGGESTION") + '</strong><span>' + esc(banglaMode ? finding.banglaSuggestion : finding.suggestion) + '</span>' + (finding.replacement ? '<code>' + esc(finding.replacement.trim()) + '</code>' : "") + '</div></div></article>';
    }).join("");
    const heading = findings.length
      ? (isBangla ? findings.length + "টি pattern review করুন" : findings.length + (findings.length === 1 ? " possible issue to review" : " possible issues to review"))
      : (isBangla ? "পরিচিত কোনো pattern মেলেনি" : "No common patterns found");
    output.innerHTML = '<div class="results-heading"><div><p class="eyebrow">LOCAL RULE-BASED CHECK</p><h2>' + heading + '</h2><p>' + (isBangla ? "এগুলো heuristic hint, compiler diagnostic নয়। execution result নিচে দেখুন।" : "Heuristic hints, not compiler diagnostics. See the execution result below.") + '</p></div><div class="explanation-language" role="group" aria-label="Explanation language"><button type="button" data-explanation-language="en" aria-pressed="' + (!isBangla) + '">English</button><button type="button" data-explanation-language="bn" aria-pressed="' + isBangla + '">বাংলা</button></div></div>' +
      (findings.length ? '<div class="finding-list">' + findingCards + '</div>' : '<div class="panel clean-result"><span>✦</span><div><strong>' + (isBangla ? "কোনো পরিচিত সমস্যা চোখে পড়েনি।" : "Nothing obvious jumped out.") + '</strong><p>' + (isBangla ? "এই সীমিত checker সব bug ধরতে পারে না। পরিষ্কার ফল মানেই code সঠিক বা নিরাপদ—এমন নয়।" : "This limited checker cannot find every bug. A clean result does not guarantee that code compiles, behaves correctly, or is secure.") + '</p></div></div>') +
      (result.correctedCode ? '<div class="panel corrected-panel"><div class="corrected-heading"><div><strong>Possible line edits</strong><p>Review carefully; this suggestion only applies the simple fixes shown above.</p></div><button class="small-button" id="copy-corrected">▣ Copy suggestion</button></div><pre><code>' + esc(result.correctedCode) + '</code></pre></div>' : "") +
      renderCodeWalkthrough(code);
    $$(".explanation-language button", output).forEach(function (button) {
      button.addEventListener("click", function () {
        localStorage.setItem(KEYS.explanation, button.dataset.explanationLanguage);
        renderAnalysisResult(result, code, language);
      });
    });
    const copyButton = $("#copy-corrected");
    if (copyButton) copyButton.addEventListener("click", function () { copyText(result.correctedCode, "Suggested code copied."); });

    const sourceLines = code.split(/\r?\n/).slice(0, 200);
    let currentLine = showWalkthroughLine(0, sourceLines);
    $("#walkthrough-previous").addEventListener("click", function () {
      currentLine = showWalkthroughLine(currentLine - 1, sourceLines);
    });
    $("#walkthrough-next").addEventListener("click", function () {
      currentLine = showWalkthroughLine(currentLine + 1, sourceLines);
    });
    $("#walkthrough-lines").addEventListener("click", function (event) {
      const button = event.target.closest("[data-walk-line]");
      if (button) currentLine = showWalkthroughLine(Number(button.dataset.walkLine), sourceLines);
    });
  }

  function addTextElement(parent, tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function renderExecutionResult(execution, structure) {
    const panel = document.createElement("section");
    panel.className = "panel execution-result" + (execution.status === "error" ? " execution-error" : "");
    const errorTitle = execution.requestError ? "Submission failed" : "Compiler or runtime error";
    panel.setAttribute("aria-label", execution.status === "error" ? errorTitle : "Execution result");
    if (execution.status === "error") panel.setAttribute("role", "alert");

    addTextElement(panel, "h2", "", execution.status === "error" ? errorTitle : "Program output");
    const output = document.createElement("pre");
    const outputCode = document.createElement("code");
    outputCode.textContent = execution.output || (execution.status === "success" ? "(Program completed with no output.)" : "The program did not complete successfully.");
    output.appendChild(outputCode);
    panel.appendChild(output);

    if (execution.status === "success" && structure) {
      const mainSection = document.createElement("section");
      mainSection.className = "main-lines";
      addTextElement(mainSection, "h3", "", "Main Logic Lines");
      if (structure.mainLines.length) {
        structure.mainLines.forEach(function (item) {
          const line = document.createElement("article");
          line.className = "main-line-item";
          addTextElement(line, "code", "", "Line " + item.lineNumber + ": " + item.code);
          addTextElement(line, "p", "", item.reason);
          mainSection.appendChild(line);
        });
      } else {
        addTextElement(mainSection, "p", "", "No active code lines were found to highlight.");
      }
      panel.appendChild(mainSection);

      const breakdown = document.createElement("section");
      breakdown.className = "line-breakdown";
      addTextElement(breakdown, "h3", "", "Line-by-Line Explanation");
      const list = document.createElement("ol");
      structure.lineByLine.forEach(function (item) {
        const row = document.createElement("li");
        addTextElement(row, "span", "line-number", "Line " + item.lineNumber);
        addTextElement(row, "code", "", item.code);
        addTextElement(row, "p", "", item.explanation);
        list.appendChild(row);
      });
      breakdown.appendChild(list);
      panel.appendChild(breakdown);
    }

    $("#debug-results").appendChild(panel);
  }

  function restoreReview(row) {
    const code = String(row.code || row.submitted_code || "");
    const language = row.language || "c";
    const status = row.status || row.execution_status;
    const stdin = String(row.stdin || "");
    $("#debug-code").value = code;
    $("#debug-stdin").value = stdin;
    $("#debug-language").value = language;
    $("#debug-language-label").textContent = languageLabel(language);
    updateGutter($("#debug-code"), $("#debug-gutter"), $("#debug-char-count"));
    $("#debug-results").innerHTML = "";

    if (status === "clean" || status === "success") {
      const mode = $("#experience-level").value;
      const result = window.CodeBugDebugger.analyze(code, language, mode);
      const structure = window.CodeBugDebugger.analyzeCodeStructure(code, language);
      renderAnalysisResult(result, code, language);
      renderExecutionResult({ status: "success", output: row.execution_output || "" }, structure);
    } else {
      renderExecutionResult({
        status: "error",
        output: row.execution_output || row.error_explanations || "This saved run ended with an error."
      });
    }

    if (location.hash !== "#debugger") location.hash = "debugger";
    else showView("debugger");
    $("#debug-code").focus();
  }

  function saveDebuggingReview(code, language, stdin, findings, execution) {
    const auth = window.BugnexAuth;
    if (!auth || !auth.getLocalProfile()) {
      toast("Choose a local email profile to save this review.");
      return;
    }
    if (!window.BugNexHistory) {
      toast("Local debugging history is unavailable.", "warning");
      return;
    }
    const titles = findings.map(function (finding) { return finding.title; });
    const explanations = findings.map(function (finding) {
      return "Line " + finding.line + ": " + finding.explanation;
    });
    if (execution.status === "error" && execution.output) {
      titles.unshift("Execution error");
      explanations.unshift(execution.output);
    }
    try {
      const saveResult = window.BugNexHistory.saveReview({
        language: language,
        submittedCode: code,
        stdin: stdin,
        detectedErrors: titles.join("; ").slice(0, 2000),
        errorExplanations: explanations.join("\n").slice(0, 5000),
        suggestedSolutions: findings.map(function (finding) { return finding.suggestion; }).join("\n").slice(0, 5000),
        executionStatus: execution.status,
        executionOutput: execution.output
      });
      if (saveResult && saveResult.skipped) return;
      toast("Review saved in this browser.");
    } catch (error) {
      toast(error.message || "Could not save debugging history.", "warning");
    }
  }

  async function runAnalysis() {
    const code = $("#debug-code").value;
    if (!code.trim()) {
      toast("Add some code before submitting.", "warning");
      $("#debug-code").focus();
      return;
    }
    if (code.length > 30000) {
      toast("Code must be 30,000 characters or fewer.", "warning");
      $("#debug-code").focus();
      return;
    }
    const button = $("#debug-button");
    const language = $("#debug-language").value;
    const mode = $("#experience-level").value;
    const stdin = $("#debug-stdin").value;
    if (stdin.length > 10000) {
      toast("Custom input must be 10,000 characters or fewer.", "warning");
      $("#debug-stdin").focus();
      return;
    }
    let reviewSaveStarted = false;
    button.disabled = true;
    button.innerHTML = '<span class="spinner"></span> Running &amp; analyzing code…';
    $("#debug-results").innerHTML = "";
    try {
      await new Promise(function (resolve) { window.setTimeout(resolve, 0); });
      const requestController = new AbortController();
      const requestTimeout = window.setTimeout(function () { requestController.abort(); }, 25000);
      let response;
      try {
        response = await fetch("/api/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language: language, code: code, stdin: stdin }),
          signal: requestController.signal
        });
      } catch (error) {
        if (requestController.signal.aborted) throw new Error("Code execution timed out. Please try again.");
        throw error;
      } finally {
        window.clearTimeout(requestTimeout);
      }
      let execution;
      try {
        execution = await response.json();
      } catch (error) {
        throw new Error("The execution service returned an invalid response.");
      }
      if (!response.ok) {
        throw new Error(execution.message || "Code submission failed (HTTP " + response.status + ").");
      }
      if (execution.status === "error") {
        renderExecutionResult(execution);
        saveDebuggingReview(code, language, stdin, [], execution);
        reviewSaveStarted = true;
        toast("The program did not run successfully. See the error output.", "warning");
        return;
      }
      if (execution.status !== "success") {
        throw new Error("The execution service returned an unknown result.");
      }

      const structure = window.CodeBugDebugger.analyzeCodeStructure(code, language);
      const result = window.CodeBugDebugger.analyze(code, language, mode);
      renderAnalysisResult(result, code, language);
      renderExecutionResult(execution, structure);
      const summary = readGrowthSummary();
      summary.reviews = (Number(summary.reviews) || 0) + 1;
      summary.languages = summary.languages && typeof summary.languages === "object" ? summary.languages : {};
      summary.languages[language] = (Number(summary.languages[language]) || 0) + 1;
      summary.levels = summary.levels && typeof summary.levels === "object" ? summary.levels : {};
      summary.levels[mode] = (Number(summary.levels[mode]) || 0) + 1;
      localStorage.setItem(KEYS.growth, JSON.stringify(summary));
      renderGrowthReport();
      saveDebuggingReview(code, language, stdin, result.findings, execution);
      reviewSaveStarted = true;
    } catch (error) {
      const message = error && error.message ? error.message : "Could not submit or analyze this code.";
      renderExecutionResult({ status: "error", output: message, requestError: true });
      if (!reviewSaveStarted) {
        saveDebuggingReview(code, language, stdin, [], { status: "error", output: message });
      }
      toast(message, "warning");
    } finally {
      button.disabled = false;
      button.innerHTML = '✦ &nbsp; Run &amp; explain code <span>→</span>';
    }
  }

  function copyText(text, successMessage) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(successMessage || "Copied to clipboard."); }).catch(function () { fallbackCopy(text, successMessage); });
      return;
    }
    fallbackCopy(text, successMessage);
  }
  function fallbackCopy(text, successMessage) {
    const temporary = document.createElement("textarea");
    temporary.value = text;
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.appendChild(temporary);
    temporary.select();
    const copied = document.execCommand("copy");
    temporary.remove();
    toast(copied ? (successMessage || "Copied to clipboard.") : "Could not copy automatically. Select and copy the code instead.", copied ? "" : "warning");
  }

  function downloadCode() {
    const extensions = { c: "c", cpp: "cpp", python: "py", java: "java" };
    const language = $("#playground-language").value;
    const blob = new Blob([$("#playground-code").value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "codebug-snippet." + extensions[language];
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast("Your code snippet was downloaded.");
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(KEYS.theme, theme);
    const isDark = theme === "dark";
    $("#theme-toggle").textContent = isDark ? "☼" : "☾";
    $("#theme-toggle").setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  }

  window.addEventListener("hashchange", function () { showView(location.hash.slice(1)); });
  window.BugNexApp = { restoreReview: restoreReview };
  window.addEventListener("bugnex-progression-updated", function () {
    renderStats();
    if ($("#view-challenges").classList.contains("active")) renderChallenge();
  });
  window.addEventListener("bugnex-auth-change", renderStats);
  $$("[data-view]").forEach(function (link) { link.addEventListener("click", function () { showView(link.dataset.view); }); });
  $("#menu-toggle").addEventListener("click", function () {
    const open = $("#sidebar").classList.toggle("open");
    $("#menu-toggle").setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  $("#theme-toggle").addEventListener("click", function () { setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light"); });
  $("#global-search").addEventListener("keydown", function (event) {
    if (event.key === "Enter" && event.currentTarget.value.trim()) {
      const query = event.currentTarget.value.trim();
      $("#library-search").value = query;
      $("#language-filter").value = "all";
      addRecent(query);
      location.hash = "library";
      renderLibrary();
    }
  });
  $("#library-search").addEventListener("input", function () {
    renderLibrary();
    if (this.value.trim().length > 1) addRecent(this.value.trim());
  });
  $("#language-filter").addEventListener("change", renderLibrary);
  $("#reset-library").addEventListener("click", function () { $("#library-search").value = ""; $("#language-filter").value = "all"; renderLibrary(); });
  $("#error-grid").addEventListener("click", function (event) {
    const button = event.target.closest("[data-copy]");
    if (button) copyText(button.dataset.copy, "Corrected example copied.");
  });

  setupEditor("debug-code", "debug-gutter", "debug-char-count");
  setupEditor("playground-code", "playground-gutter", "playground-char-count");
  $("#debug-button").addEventListener("click", runAnalysis);
  $("#clear-debugger").addEventListener("click", function () {
    $("#debug-code").value = "";
    $("#debug-stdin").value = "";
    updateGutter($("#debug-code"), $("#debug-gutter"), $("#debug-char-count"));
    $("#debug-results").innerHTML = "";
    toast("Debugger editor cleared.");
  });
  $("#experience-level").addEventListener("change", function () {
    localStorage.setItem(KEYS.level, this.value);
    $("#experience-description").textContent = levelDescriptions[this.value] || levelDescriptions.beginner;
  });
  $("#debug-language").addEventListener("change", function () { $("#debug-language-label").textContent = languageLabel(this.value); });
  $("#playground-language").addEventListener("change", function () {
    const textarea = $("#playground-code");
    window.clearTimeout(textarea.saveTimer);
    $("#playground-language-label").textContent = languageLabel(this.value);
    if (!playgroundModified) textarea.value = playgroundStarters[this.value];
    updateGutter(textarea, $("#playground-gutter"), $("#playground-char-count"));
    localStorage.setItem(KEYS.playgroundLanguage, this.value);
    localStorage.setItem(KEYS.playground, textarea.value);
    $("#playground-status").textContent = "All changes saved";
  });
  $("#copy-code").addEventListener("click", function () { copyText($("#playground-code").value, "Playground code copied."); });
  $("#download-code").addEventListener("click", downloadCode);
  $("#clear-playground").addEventListener("click", function () {
    window.clearTimeout($("#playground-code").saveTimer);
    $("#playground-code").value = "";
    playgroundModified = true;
    updateGutter($("#playground-code"), $("#playground-gutter"), $("#playground-char-count"));
    localStorage.setItem(KEYS.playground, "");
    $("#playground-status").textContent = "All changes saved";
    toast("Playground editor cleared.");
  });
  $("#contact-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const message = { name: $("#contact-name").value.trim(), email: $("#contact-email").value.trim(), note: $("#contact-message").value.trim(), date: new Date().toISOString() };
    const messages = readList("codebug-contact-notes");
    messages.push(message);
    localStorage.setItem("codebug-contact-notes", JSON.stringify(messages.slice(-10)));
    event.currentTarget.reset();
    toast("Thanks! Your note was saved on this device.");
  });
  document.addEventListener("keydown", function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("#global-search").focus();
    }
  });

  const storedPlayground = localStorage.getItem(KEYS.playground);
  const storedPlaygroundLanguage = localStorage.getItem(KEYS.playgroundLanguage);
  if (playgroundStarters[storedPlaygroundLanguage]) $("#playground-language").value = storedPlaygroundLanguage;
  const starterValues = Object.keys(playgroundStarters).map(function (language) { return playgroundStarters[language]; });
  if (storedPlayground !== null) {
    playgroundModified = storedPlayground === "" ||
      starterValues.indexOf(storedPlayground) === -1 &&
      storedPlayground !== legacyPlaygroundStarter;
    $("#playground-code").value = playgroundModified ? storedPlayground : playgroundStarters[$("#playground-language").value];
  } else {
    $("#playground-code").value = playgroundStarters[$("#playground-language").value];
  }
  $("#playground-language-label").textContent = languageLabel($("#playground-language").value);
  updateGutter($("#playground-code"), $("#playground-gutter"), $("#playground-char-count"));
  const storedTheme = localStorage.getItem(KEYS.theme);
  setTheme(storedTheme === "light" ? "light" : "dark");
  const storedLevel = localStorage.getItem(KEYS.level);
  if (levelDescriptions[storedLevel]) $("#experience-level").value = storedLevel;
  $("#experience-description").textContent = levelDescriptions[$("#experience-level").value];
  renderStats();
  renderRecent();
  renderLibrary();
  renderLearning();
  renderChallenge();
  showView(location.hash.slice(1) || "dashboard");
})();