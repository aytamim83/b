/* Local pattern checks and structure explanations; this module never runs source code. */
(function () {
  const labels = { c: "C", cpp: "C++", python: "Python", java: "Java" };

  const levelOrder = { beginner: 0, intermediate: 1, advanced: 2, professional: 3 };
  const bangla = {
    "Missing colon": ["Python-এ control statement বা function-এর পর colon দিতে হয়।", "লাইনের শেষে colon যোগ করুন।"],
    "Possible Python 2 print syntax": ["Python 3-এ print একটি function, তাই parentheses লাগে।", "print(value) ব্যবহার করুন।"],
    "Assignment in condition": ["একটি equals চিহ্ন assignment বোঝায়; condition-এ সাধারণত comparison দরকার।", "তুলনা করতে চাইলে == ব্যবহার করুন।"],
    "Possible assignment in condition": ["একটি equals চিহ্ন assignment বোঝায়; এতে condition-এর ফল বদলে যেতে পারে।", "আপনি == দিয়ে তুলনা করতে চেয়েছিলেন কি না দেখুন।"],
    "Check the standard I/O header": ["printf-এর declaration stdio.h-এ থাকে।", "C ফাইলের শুরুতে #include <stdio.h> যোগ করুন।"],
    "Check the iostream header": ["C++ stream-এর জন্য iostream header প্রয়োজন।", "ফাইলের শুরুতে #include <iostream> যোগ করুন।"],
    "String compared with ==": ["Java-তে == String-এর লেখা নয়, object reference তুলনা করে।", "String-এর লেখা তুলনা করতে .equals() ব্যবহার করুন।"],
    "Possible off-by-one loop": ["এই <= condition অতিরিক্ত একটি iteration চালাতে পারে।", "শেষ valid index যাচাই করে < দরকার কি না দেখুন।"],
    "Possible missing semicolon": ["এই statement-এ semicolon অনুপস্থিত হতে পারে।", "লাইনের শেষে ; দরকার কি না যাচাই করুন।"],
    "Unmatched braces": ["খোলা ও বন্ধ curly brace-এর সংখ্যা মেলেনি।", "প্রতিটি block-এর { এবং } মিলিয়ে দেখুন।"],
    "Possible array index out of bounds": ["Array বা list-এর valid সীমার বাইরে index ব্যবহার হতে পারে।", "প্রথম ও শেষ index এবং collection-এর length যাচাই করুন।"],
    "Possible nested-loop performance cost": ["একটির ভেতরে আরেকটি loop থাকায় বড় input-এ কাজের পরিমাণ দ্রুত বাড়তে পারে।", "বড় input দিয়ে complexity এবং বিকল্প algorithm বিবেচনা করুন।"],
    "Possible null pointer dereference": ["Null pointer dereference করলে program অনিরাপদভাবে আচরণ করতে পারে।", "Dereference করার আগে pointer বৈধ কি না যাচাই করুন।"],
    "Potential hard-coded secret": ["কোডে password, token বা key-এর মতো গোপন মান থাকতে পারে।", "Secret source code-এ না রেখে নিরাপদ configuration-এ রাখুন এবং প্রকাশিত হলে rotate করুন।"],
    "Potential unsafe dynamic evaluation": ["Dynamic evaluation অনির্ভরযোগ্য input পেলে নিরাপত্তা ঝুঁকি তৈরি করতে পারে।", "Input validate করুন এবং সম্ভব হলে eval/exec/system এড়িয়ে চলুন।"],
    "Potential SQL injection risk": ["Query-তে dynamic string জোড়া লাগানো হলে SQL injection-এর ঝুঁকি থাকতে পারে।", "Parameterized query ব্যবহার করুন; এই নিয়মটি শুধু code pattern দেখে সতর্ক করছে।"],
    "Potential recursion base-case concern": ["Recursive function-এর base case বা input ছোট হওয়ার pattern স্পষ্ট নয়। এটি heuristic signal, পূর্ণ control-flow analysis নয়।", "Base case নির্দিষ্ট করুন এবং প্রতিটি recursive call সেটির দিকে এগোয় কি না যাচাই করুন।"],
    "Potential maintainability concern": ["দীর্ঘ code line বা বড় source file review ও পরিবর্তনকে কঠিন করতে পারে। এটি কেবল আকারভিত্তিক signal।", "ছোট function, পরিষ্কার naming, এবং যৌক্তিক module boundary বিবেচনা করুন।"]
  };

  function analyze(code, language, mode) {
    const lines = code.split(/\r?\n/);
    const findings = [];
    const javaStringVariables = language === "java"
      ? lines.map(function (line) {
        const declaration = line.match(/^\s*(?:final\s+)?String\s+([A-Za-z_]\w*)\b/);
        return declaration ? declaration[1] : null;
      }).filter(Boolean)
      : [];
    function add(line, title, explanation, suggestion, replacement, level, certainty) {
      const translations = bangla[title] || ["এই নিয়মটি একটি সম্ভাব্য code pattern শনাক্ত করেছে; এটি compiler বা security verdict নয়।", "প্রাসঙ্গিক code এবং বাস্তব input দিয়ে সতর্কভাবে যাচাই করুন।"];
      findings.push({
        line: line,
        title: title,
        explanation: explanation,
        suggestion: suggestion,
        replacement: replacement || null,
        level: level || "beginner",
        certainty: certainty || "potential",
        banglaExplanation: translations[0],
        banglaSuggestion: translations[1]
      });
    }

    lines.forEach(function (raw, index) {
      const line = raw.trim();
      const number = index + 1;
      if (!line || line.startsWith("//") || line.startsWith("#") || line.startsWith("/*") || line.startsWith("*")) return;

      if (language === "python") {
        if (/^(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(line) && !line.endsWith(":") && !line.endsWith("\\")) {
          add(number, "Missing colon", "Python uses a colon to start the indented body of a control statement or definition.", "Add a colon to the end of this line.", raw.replace(/\s*$/, ":"), "beginner", "detected");
        }
        if (/^\s*print\s+[^(:]/.test(raw)) {
          add(number, "Possible Python 2 print syntax", "In Python 3, print is a function and needs parentheses.", "Use print(value).", raw.replace(/^(\s*)print\s+(.+)$/, "$1print($2)"));
        }
        if (/^\s*if\b[^:]*?(?<![=!<>])=(?!=)[^:]*:/.test(raw)) {
          add(number, "Assignment in condition", "A single equals sign is assignment syntax; a condition usually needs a comparison.", "If you meant to compare values, use ==.", raw.replace(/(?<![=!<>])=(?!=)/, "=="));
        }
      } else {
        if (/^\s*if\s*\([^)]*(?<![=!<>])=(?!=)[^)]*\)/.test(raw)) {
          add(number, "Possible assignment in condition", "A single equals sign assigns a value. This may make the condition behave differently than intended.", "Check whether you meant to compare with ==.", raw.replace(/(?<![=!<>])=(?!=)/, "=="));
        }
        if ((language === "c" || language === "cpp") && /\bprintf\s*\(/.test(line) && !/^\s*#include\s*</.test(code) && !/stdio\.h/.test(code)) {
          add(number, "Check the standard I/O header", "printf is declared in stdio.h; without that include, many compilers will report a declaration issue.", "Add #include <stdio.h> near the top of a C source file.");
        }
        if (language === "cpp" && /\b(?:cout|cin)\s*(?:<<|>>)/.test(line) && !/^\s*#include\s*</.test(code) && !/iostream/.test(code)) {
          add(number, "Check the iostream header", "The C++ stream objects are declared by the iostream header.", "Add #include <iostream> near the top of the file.");
        }
        if (language === "java" && javaStringVariables.some(function (name) {
          return new RegExp("\\b" + name + "\\s*==\\s*[\"']|[\"'][^\"']*[\"']\\s*==\\s*\\b" + name + "\\b").test(line);
        })) {
          add(number, "String compared with ==", "Java's == checks whether two references are identical, rather than comparing their text.", "Use .equals() to compare String contents.", null, "intermediate");
        }
        if (/\bfor\s*\([^;]*\b\w+\s*=\s*0\s*;\s*\w+\s*<=\s*\w+/.test(line)) {
          add(number, "Possible off-by-one loop", "A <= bound can include one extra iteration. For zero-based arrays, the final valid index is length - 1.", "Check whether this condition should use < instead of <=.", raw.replace("<=", "<"), "intermediate");
        }
        if ((language === "c" || language === "cpp") && /\b(?:int|float|double|char)\s+\w+\s*=\s*[^;{}]+$/.test(line)) {
          add(number, "Possible missing semicolon", "C and C++ declarations need to end with a semicolon.", "Add ; at the end of this declaration.", raw.replace(/\s*$/, ";"));
        } else if (language === "java" && /^(?!.*[{}:;]\s*$)(?:int|double|float|boolean|char|String|long|short|byte)\s+\w+\s*=\s*[^;{}]+$/.test(line)) {
          add(number, "Possible missing semicolon", "Java declarations and statements need to end with a semicolon.", "Add ; at the end of this statement.", raw.replace(/\s*$/, ";"));
        } else if ((language === "c" || language === "cpp" || language === "java") &&
          /^(?:return\b.+|(?:printf|puts|scanf|std::cout|std::cin|System\.out\.print(?:ln)?|[A-Za-z_]\w*)\s*.+\)|[A-Za-z_]\w*\s*(?:\+=|-=|\*=|\/=|=(?!=)|\+\+|--)\s*[^;{}]+)$/.test(line) &&
          !/[;{}:]$/.test(line) && !/^(?:if|for|while|switch|catch)\b/.test(line)) {
          add(number, "Possible missing semicolon", "This looks like a statement, and statements in this language usually end with a semicolon.", "Check whether this line needs ;.", raw.replace(/\s*$/, ";"));
        }
      }
    });

    if (language === "c" || language === "cpp" || language === "java") {
      let opens = 0;
      let closes = 0;
      lines.forEach(function (raw) {
        const codeLine = raw.replace(/\/\/.*$/, "").replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/'(?:\\.|[^'\\])*'/g, "''");
        opens += (codeLine.match(/{/g) || []).length;
        closes += (codeLine.match(/}/g) || []).length;
      });
      if (opens !== closes) {
        add(Math.max(1, lines.length), "Unmatched braces", "The number of opening and closing braces does not match. This can leave a block unfinished or close it too early.", "Check each function, class, and control block for a matching { and }.", null, "beginner", "detected");
      }
    }

    const dynamicSqlLine = lines.findIndex(function (sourceLine) {
      return /\b(?:query|sql)\b\s*=\s*.*(?:\+|\.format\s*\(|f["'])/i.test(sourceLine) &&
        /\b(?:select|insert|update|delete)\b/i.test(sourceLine);
    });
    const queryExecutionLine = lines.findIndex(function (sourceLine) { return /\b(?:execute|query)\s*\(/i.test(sourceLine); });
    lines.forEach(function (raw, index) {
      const line = raw.trim();
      const number = index + 1;
      if (!line || line.startsWith("//") || line.startsWith("#") || line.startsWith("/*") || line.startsWith("*")) return;
      if (/^[A-Za-z_]\w*\s*\[[^\]]+\]\s*=/.test(line) &&
          (/\.length\b|\.size\s*\(\s*\)|\blen\s*\(/.test(line) || /\[\s*\d+\s*\]/.test(line))) {
        add(number, "Possible array index out of bounds", "This line uses an indexed collection. The available code pattern cannot confirm that the index stays within its valid bounds.", "Check the collection length and ensure every possible index is valid.", null, "intermediate");
      }
      if ((language === "c" || language === "cpp") && /(?:\*\s*(?:NULL|nullptr)\b|(?:NULL|nullptr)\s*->)/.test(line)) {
        add(number, "Possible null pointer dereference", "This line combines a null pointer value with pointer use. The surrounding control flow is not evaluated.", "Do not dereference a pointer unless it points to a live object.", null, "advanced");
      }
      if (mode === "professional" && /\b(?:password|passwd|secret|api[_-]?key|access[_-]?token)\b\s*[:=]\s*["'][^"']{6,}["']/i.test(line)) {
        add(number, "Potential hard-coded secret", "A string assigned to a secret-like variable may be a credential. The checker cannot determine whether it is real or active.", "Move secrets to a secure runtime configuration, and rotate any credential that may have been exposed.", null, "professional");
      }
      if (mode === "professional" && ((language === "python" && /\b(?:eval|exec)\s*\(/.test(line)) || ((language === "c" || language === "cpp") && /\bsystem\s*\(/.test(line)))) {
        add(number, "Potential unsafe dynamic evaluation", "Dynamic evaluation or shell invocation can be dangerous when values are influenced by untrusted input.", "Avoid dynamic execution where possible; validate inputs and use safer APIs.", null, "professional");
      }
      if (mode === "professional" && (
        /\b(?:execute|query)\s*\([^)]*(?:\+|%s|\.format\s*\(|f["'])/i.test(line) ||
        (dynamicSqlLine >= 0 && queryExecutionLine === index)
      )) {
        add(number, "Potential SQL injection risk", "This query-like call appears to combine a query with dynamic string construction. The checker cannot verify the database API or input source.", "Use parameterized queries instead of concatenating input into SQL.", null, "professional");
      }
    });

    if (language === "python" && (mode === "advanced" || mode === "professional")) {
      lines.forEach(function (raw, index) {
        const definition = raw.match(/^\s*def\s+([A-Za-z_]\w*)\s*\(/);
        if (!definition) return;
        const functionName = definition[1];
        const body = [];
        for (let bodyIndex = index + 1; bodyIndex < lines.length; bodyIndex += 1) {
          if (/^\S/.test(lines[bodyIndex]) && /^\s*def\s+/.test(lines[bodyIndex])) break;
          body.push(lines[bodyIndex]);
        }
        const recursiveCall = body.findIndex(functionLine => new RegExp("\\b" + functionName + "\\s*\\(").test(functionLine));
        if (recursiveCall >= 0 && !/\bif\b.*(?:==\s*0|<=\s*1|is\s+None)/.test(body.slice(0, recursiveCall + 1).join("\n"))) {
          add(index + recursiveCall + 2, "Potential recursion base-case concern", "This function calls itself, but a simple base-case pattern was not found before the recursive call. More complex valid base cases may not be recognized.", "Check that every recursive path reaches a base case and reduces the problem.", null, "advanced");
        }
      });
    }

    if (mode === "advanced" || mode === "professional") {
      let outerLoopIndent = null;
      lines.forEach(function (raw, index) {
        const line = raw.trim();
        const isLoop = language === "python" ? /^(for|while)\b/.test(line) : /\b(for|while)\s*\(/.test(line);
        if (!isLoop) return;
        const indent = raw.length - raw.trimStart().length;
        if (outerLoopIndent !== null && indent > outerLoopIndent) {
          add(index + 1, "Possible nested-loop performance cost", "A loop appears inside another loop. This can increase work substantially as input grows; static indentation or braces are only a rough signal.", "Estimate the algorithm's complexity and test representative input sizes.", null, "advanced");
          outerLoopIndent = null;
          return;
        }
        outerLoopIndent = indent;
      });
    }

    if (mode === "professional") {
      const longLine = lines.findIndex(function (line) { return line.length > 120; });
      if (longLine >= 0) {
        add(longLine + 1, "Potential maintainability concern", "This line is longer than 120 characters, which can make code harder to scan. The checker cannot assess the surrounding style conventions.", "Consider extracting a helper or formatting the expression across multiple lines.", null, "professional");
      } else if (lines.length > 80) {
        add(1, "Potential maintainability concern", "This file contains more than 80 lines. File size alone does not indicate poor quality, but it can be a useful review prompt.", "Consider whether related responsibilities can be separated into focused modules.", null, "professional");
      }
    }

    const seen = new Set();
    const unique = findings.filter(function (finding) {
      const key = finding.line + ":" + finding.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const activeMode = levelOrder[mode] === undefined ? "beginner" : mode;
    const visibleFindings = unique.filter(function (finding) { return levelOrder[finding.level] <= levelOrder[activeMode]; });
    return {
      language: labels[language] || language,
      findings: visibleFindings,
      correctedCode: visibleFindings.some(function (item) { return item.replacement; })
        ? lines.map(function (line, index) {
          const item = visibleFindings.find(function (finding) { return finding.line === index + 1 && finding.replacement; });
          return item ? item.replacement : line;
        }).join("\n")
        : null
    };
  }

  function stripLineComments(source, language, state) {
    const isPython = language === "python";
    let output = "";
    let quote = "";
    let escaped = false;
    for (let index = 0; index < source.length; index += 1) {
      const character = source[index];
      const next = source[index + 1];
      if (state.inBlockComment) {
        if (character === "*" && next === "/") {
          state.inBlockComment = false;
          index += 1;
        }
        continue;
      }
      if (quote) {
        output += character;
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === quote) quote = "";
        continue;
      }
      if (!isPython && character === "/" && next === "*") {
        state.inBlockComment = true;
        index += 1;
      } else if (character === "/" && next === "/") {
        break;
      } else if (isPython && character === "#") {
        break;
      } else {
        output += character;
        if (character === "\"" || character === "'") quote = character;
      }
    }
    return output;
  }

  function explainActiveLine(line, language) {
    const trimmed = line.trim();
    if (/^[{}]\s*;?$/.test(trimmed)) return "This brace marks the start or end of a code block.";
    if (/^#\s*include\b/.test(trimmed)) return "This includes a library header so the program can use its declarations.";
    if (/^(import|from)\b/.test(trimmed)) return "This imports a module or library the program uses.";
    if (/^using\s+namespace\b/.test(trimmed)) return "This makes names from a C++ namespace available without repeating its prefix.";
    if (/^(?:(?:public|private|protected|abstract|final|static)\s+)*(?:class|interface|enum|record)\b/.test(trimmed)) {
      return "This declares a class or type that groups related data and behavior.";
    }
    if (/^(?:}\s*)?(?:else\b|elif\b|else\s+if\b|if\b|switch\b|case\b|default\b)/.test(trimmed)) {
      return "This checks a condition or selects a branch that controls which code runs.";
    }
    if (/^(for\b|while\b|do\b)/.test(trimmed)) return "This loop repeats its body while its iteration rule or condition allows.";
    if (/^return\b/.test(trimmed)) return "This returns a value from the current function, or ends that function.";
    if (/^(def\s+\w+|(?:public|private|protected|static|final|synchronized|abstract|\s)*[\w:<>,*&\[\]\s]+\s+\w+\s*\([^;]*\)\s*(?:\{|$))/.test(trimmed)) {
      return "This defines a function or method and describes the work it can perform.";
    }
    if (/\b(?:input|scanf|fscanf|cin|nextInt|nextLine|readLine|read)\s*(?:\(|>>)/.test(trimmed)) {
      return "This reads input that the program will use.";
    }
    if (/\b(?:print|printf|puts|putchar|println|printStream|console\.log)\s*\(/.test(trimmed) ||
        /\b(?:cout|System\.out)\b/.test(trimmed)) {
      return "This displays a value or message as program output.";
    }
    if (/^(?:const|let|var|int|long|short|float|double|char|bool|boolean|string|String|auto|unsigned|static)\b/.test(trimmed) ||
        /^[A-Za-z_$][\w$]*(?:(?:::|\.)[A-Za-z_$][\w$]*)*(?:<[^>]+>)?(?:\[\])?\s+[*&]?[A-Za-z_$][\w$]*\s*(?:=|;|,|\[)/.test(trimmed)) {
      return "This declares a variable and may also give it its starting value.";
    }
    if (/^[A-Za-z_]\w*\s*(?:\+=|-=|\*=|\/=|%=|=(?!=))/.test(trimmed)) {
      return /(?:\+=|-=|\*=|\/=|%=)|[+\-*\/%]/.test(trimmed)
        ? "This updates a variable using a calculation."
        : "This assigns a value to a variable.";
    }
    if (/^[A-Za-z_]\w*\s*\(/.test(trimmed) || /^\w[\w.]*\s*\(/.test(trimmed)) {
      return "This calls a function or method to perform an operation.";
    }
    if (/^(?:#|\/\/|\/\*|\*\/)/.test(trimmed)) return "This is a directive or structural statement.";
    return language === "python"
      ? "This statement performs an operation in the program."
      : "This statement performs an operation or completes part of a code block.";
  }

  function analyzeCodeStructure(code, language) {
    const commentState = { inBlockComment: false };
    const activeLines = code.split(/\r?\n/).map(function (source, index) {
      const clean = stripLineComments(source, language, commentState).trim();
      return clean ? { lineNumber: index + 1, code: clean } : null;
    }).filter(Boolean);

    const functionNames = new Set();
    const functionDefinitionLines = new Set();
    activeLines.forEach(function (item) {
      const definition = item.code.match(/^\s*(?:def|function)\s+([A-Za-z_]\w*)\s*\(/) ||
        (!/^\s*(?:return|if|for|while|switch|catch|throw|new)\b/.test(item.code) &&
          item.code.match(/^\s*(?:[\w:<>,*&\[\]\s]+)\s+([A-Za-z_]\w*)\s*\([^;]*\)\s*\{?$/));
      if (definition) {
        functionNames.add(definition[1]);
        functionDefinitionLines.add(item.lineNumber);
      }
    });

    const scoredLines = activeLines.map(function (item) {
      const line = item.code;
      let score = 0;
      let reason = "";
      if (/^(?:}\s*)?(?:if|elif|else\s+if|else|switch|case|default)\b/.test(line)) {
        score = 4;
        reason = "This decision controls which path the program follows.";
      }
      if (/^(?:for|while|do)\b/.test(line)) {
        score = Math.max(score, 4);
        reason = "This loop controls how often a central operation is repeated.";
      }
      if (/^return\b/.test(line) && /\S/.test(line.replace(/^return\b/, ""))) {
        score = Math.max(score, 5);
        reason = "This produces the function's result, which is central to its purpose.";
      }
      if (/(?:\+=|-=|\*=|\/=|%=)/.test(line) ||
          (/\b[A-Za-z_]\w*\s*=\s*[^=;]*[+\-*\/%]/.test(line))) {
        score = Math.max(score, 4);
        reason = "This calculation updates a value used by the program's logic.";
      }
      if (/\b(?:print|printf|puts|println|console\.log)\s*\(|\b(?:cout|System\.out)\b/.test(line)) {
        score = Math.max(score, 3);
        reason = "This presents the program's result or an important message.";
      }
      if (/\b(?:input|scanf|cin|nextInt|nextLine|readLine)\s*(?:\(|>>)/.test(line)) {
        score = Math.max(score, 3);
        reason = "This obtains input that drives the program's behavior.";
      }
      const calledNames = /\breturn\b/.test(line) ? line.match(/\b[A-Za-z_]\w*\s*\(/g) || [] : [];
      if (!functionDefinitionLines.has(item.lineNumber) && calledNames.some(function (call) {
        return functionNames.has(call.replace(/\s*\($/, ""));
      })) {
        score = Math.max(score, 6);
        reason = "This recursive call applies the function again to continue solving the problem.";
      }
      return {
        lineNumber: item.lineNumber,
        code: line,
        score: score,
        reason: reason
      };
    });

    const highestScore = scoredLines.reduce(function (highest, item) {
      return Math.max(highest, item.score);
    }, 0);
    const mainLines = highestScore
      ? scoredLines.filter(function (item) {
        return item.score > 0 && item.score >= Math.max(2, highestScore - 1);
      }).slice(0, 5)
      : (scoredLines.length ? [scoredLines[0]] : []);

    return {
      mainLines: mainLines.map(function (item) {
        return {
          lineNumber: item.lineNumber,
          code: item.code,
          reason: item.reason || "This line contributes to the program's main behavior."
        };
      }),
      lineByLine: activeLines.map(function (item) {
        return {
          lineNumber: item.lineNumber,
          code: item.code,
          explanation: explainActiveLine(item.code, language)
        };
      })
    };
  }

  window.CodeBugDebugger = {
    analyze: analyze,
    analyzeCodeStructure: analyzeCodeStructure,
    levels: Object.keys(levelOrder)
  };
})();