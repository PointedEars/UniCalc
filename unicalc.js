/* Imports */
const _getDataObject = jsx.object.getDataObject;
const _getProperty = jsx.object.getProperty;

const _escape = jsx.regexp.escape;
const _RegExp = jsx.regexp.RegExp;
const _String = jsx.regexp.String;

/* exported toASCII, updateUnicode, calc, insertSymbol */

const blackboard_map = _getDataObject({
  'C': 'ℂ',
  'E': '𝔼',  /* U+1D53C MATHEMATICAL DOUBLE-STRUCK CAPITAL E */
  'H': 'ℍ',
  'N': 'ℕ',
  'P': 'ℙ',
  'Q': 'ℚ',
  'R': 'ℝ',
  'Z': 'ℤ'
});

const combining_map = {
  'dot':  '\u0307',  /* U+0307 COMBINING DOT ABOVE */
  'ddot': '\u0308',  /* U+0308 COMBINING DIAERESIS */
  'vec':  '\u20D7'   /* U+20D7 COMBINING RIGHT ARROW ABOVE */
};

const greek_map = {
  'alpha': 'α',
  'beta': 'β',
  'gamma': 'γ',
  'delta': 'δ',
  'epsilon': 'ε',
  'zeta': 'ζ',
  'eta': 'η',
  'theta': 'θ',
  'iota': 'ι',
  'kappa': 'κ',
  'lambda': 'λ',
  'mu': 'μ',
  'nu': 'ν',
  'xi': 'ξ',
  'omicron': 'ο',
  'pi': 'π',
  'rho': 'ρ',
  'varsigma': 'ς',
  'sigma': 'σ',
  'tau': 'τ',
  'upsilon': 'υ',
  'phi': 'φ',
  'chi': 'χ',
  'psi': 'ψ',
  'omega': 'ω',
  'Alpha': 'Α',
  'Beta': 'Β',
  'Gamma': 'Γ',
  'Delta': 'Δ',
  'Epsilon': 'Ε',
  'Zeta': 'Ζ',
  'Eta': 'Η',
  'Theta': 'Θ',
  'Iota': 'Ι',
  'Kappa': 'Κ',
  'Lambda': 'Λ',
  'Mu': 'Μ',
  'Nu': 'Ν',
  'Xi': 'Ξ',
  'Omicron': 'Ο',
  'Pi': 'Π',
  'Rho': 'Ρ',
  'Sigma': 'Σ',
  'Tau': 'Τ',
  'Upsilon': 'Υ',
  'Phi': 'Φ',
  'Chi': 'Χ',
  'Psi': 'Ψ',
  'Omega': 'Ω'
};

const letterlike_map = {
  'hbar': 'ℏ',    /* U+210F PLANCK CONSTANT OVER TWO PI */
  'hslash': 'ℏ',  /* ditto */
  'imath': 'ⅈ'
};

const operator_map = {
  '!=': '≠',
  ':=': '≔',
  '=:': '≕',
  '==': '≡',
  '<<': '≪',
  '>>': '≫',
  '<=': '≤',
  '>=': '≥',
  '>=<': '⋛',
  '->': '→',
  '-->': '→',
  '<-': '←',
  '<--': '←',
  '<->': '↔',
  '<-->': '↔',
  '|->': '↦',
  '=>': '⇒',
  '==>': '⇒',
  '<==': '⇐',
  '<=>': '⋚',
  '<==>': '⇔',
  '<=/=>': '⇎',
  '+-': '±',
  '-+': '∓',
  "-": "−",
  "/": "∕", /* U+2215 DIVISION SLASH */
  '\\': '∖'
};

const operator_delimited_map = {
  '.': '⋅',
  "*": "×",
  '...': '…',
  '(+)': '⊕',
  '(X)': '⊗',
};

const operator_macro_map = {
  'neg': '¬',
  'and': '∧',
  'or': '∨',
  'approx': '≈',
  'BigCap': '⋂',
  'BigCup': '⋃',
  'cap': '∩',
  'cup': '∪',
  'complement': '∁',  /* U+2201 COMPLEMENT */
  'emptyset': '∅',    /* U+2205 EMPTY SET */
  'exists': '∃',
  'nexists': '∄',
  'forall': '∀',
  'not in': '∉',
  'notin': '∉',
  'inf': '∞',
  'infty': '∞',
  'infinity': '∞',
  'int': '∫',
  'neq': '≠',
  'ne': '≠',
  'in': '∈',
  'partial': '∂',
  'subset': '⊂',
  'nsubset': '⊄',
  'subseteq' : '⊆',
  'nsubseteq' : '⊈',
  'subsetneq' : '⊊',
  'supset': '⊃',
  'nsupset': '⊅',
  'supseteq': '⊇',
  'nsupseteq': '⊉',
  'supsetneq': '⊋',
  'true': '⊤',   /* U+22A4 DOWN TACK */
  'false': '⊥',  /* U+22A5 UP TACK */
  'nabla': '∇',
  'del': '∇',
  'Box': '□',    /* U+25A1 WHITE SQUARE */
  'sum': '∑'
};

const script_map = _getDataObject({
  'L': 'ℒ'
});

const subscript_ASCII2UC_map = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "+": "₊",
  "-": "₋",
  '=': '₌',
  "(": "₍",
  ")": "₎",
  'a': 'ₐ',
  'beta': 'ᵦ',
  'e': 'ₑ',
  'h': 'ₕ',
  'k': 'ₖ',
  'l': 'ₗ',
  'm': 'ₘ',
  'n': 'ₙ',
  'o': 'ₒ',
  'p': 'ₚ',
  's': 'ₛ',
  't': 'ₜ',
  'x': 'ₓ'
};

const superscript_ASCII2UC_map = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "=": "⁼",
  "(": "⁽",
  ")": "⁾",
  "+": "⁺",
  "-": "⁻",
  'T': 'ᵀ',
  'a': 'ᵃ',
  'alpha': 'ᵅ',
  'b': 'ᵇ',
  'g': 'ᵍ',
  'i': 'ⁱ',
  'k': 'ᵏ',
  'n': 'ⁿ',
  'x': 'ˣ',
  'beta': 'ᵝ',
  'inf': '\u1AB2' /* U+1AB2 COMBINING INFINITY */
};

/**
 * Return a new object where the property names and values of the source object
 * have been switched.
 *
 * Note that the new object inherits from the source object.  Existing properties,
 * including methods, are preserved and inherited from the same prototype.
 *
 * @param {Object} obj Source object
 * @returns {Object}
 */
Object.switch = (obj) => {
  const switched = Object.create(obj);
  Object.keys(obj).forEach((key) => {
    const value = obj[key];
    if (value in switched) {
      throw new jsx.object.ObjectError(
        `A property with the name "${value}" already exists`
          + ' and would be overwritten by switching property names and values.'
          + ' This must be handled manually.');
    }

    switched[value] = key;
  });

  return switched;
};

const subscript_UC2ASCII_map = Object.switch(subscript_ASCII2UC_map);
const superscript_UC2ASCII_map = Object.switch(superscript_ASCII2UC_map);

const rxUC2ASCII = _RegExp(
  "(?<operator>[−×∕])|(?<root>[√])|(?<delim>'+)"
  + "|(?<superscript>[⁰ⁱ¹²³\\u2074-\\u207e]+)"
  + "|(?<subscript>[\\u2080-\\u208e]+)"
  + "|(?<greek>[αγηπ])",
  "g");

function toASCII (unicode)
{
  const ascii = new _String(unicode.value).replace(
    rxUC2ASCII,
    function (match) {
      const groups = this.groups;
      if (groups["operator"])
      {
        switch (match)
        {
          case "−": return "-";
          case "×": return "*";
          case "∕": return "/";
        }
      }

      if (groups["root"])
      {
        switch (match)
        {
          case "√": return "sqrt";
        }
      }

      if (groups["delim"])
      {
        return "";
      }

      if (groups["superscript"])
      {
        const superscript = match.replace(
          /./g,
          function (match) {
            if (match in superscript_UC2ASCII_map) {
              return superscript_UC2ASCII_map[match];
            }

            /* Superscript 4 to 9 */
            if (/[\u2074-\u2079]/.test(match))
            {
              return String.fromCharCode(
                0x30 + (match.charCodeAt(0) - 0x2070));
            }

            return match;
          });

        return `^{${superscript}}`;
      }

      if (groups["subscript"])
      {
        const subscript = match.replace(
          /./g,
          function (match) {
            if (match in subscript_UC2ASCII_map) {
              return subscript_UC2ASCII_map[match];
            }

            /* Subscript 4 to 9 */
            if (/[\u2080-\u208e]/.test(match))
            {
              return String.fromCharCode(
                0x30 + (match.charCodeAt(0) - 0x2080));
            }

            return match;
          });

        return `_{${subscript}}`;
      }

      if (groups["greek"])
      {
        const greek_map = {
          'α': 'alpha',
          'γ': "gamma",
          'η': 'eta',
          'θ': 'theta',
          'π': 'pi'
        };

        return greek_map[match];
      }

      return match;
    });

  unicode.form.elements["q"].value = ascii;
}

/**
 * Convert the keys of an object to content of a RegExp character class.
 *
 * @param {Object} map
 * @returns {string}
 */
function toCharClassContent (map) { return Object.keys(map).join(''); }

/**
 * Comparator to sort strings by length in descending order (longest first).
 *
 * To be used as first argument of {@link Array.prototype.sort()}.
 *
 * @param {string} a
 * @param {string} b
 * @returns {int}
 *  A value less than `0` if `a` is longer than `b`;
 *  a value greater than `0` if `b` is longer than `a`;
 *  `0` otherwise.
 */
function sortByLengthDesc (a, b) { return b.length - a.length; }

/**
 * Convert the keys of an object to a RegExp alternation expression.
 *
 * @param {Object} map
 * @returns {string}
 */
function toAlternation (map)
{
  return Object.keys(map).map(_escape)
    .sort(sortByLengthDesc).join('|');
}

const combining_map_alt = toAlternation(combining_map);
const rxASCII2UC = jsx.regexp.concat(
  String.raw`(?:^|\s|\\)(?<letter_like>${toAlternation(letterlike_map)})`,
  /|_(?<subscript>\{(?<subscript_in_braces>.+?)\}|(?<subscript_standalone>[^\s*/(){}_,;.?!^\][]+))/,
  /|\^(?<superscript>\{(?<superscript_in_braces>.+?)\}|(?<superscript_standalone>[^\s*/(){}\]^_,;.?![]+))/,
  String.raw`|(?:\\)?(?<greek>${toAlternation(greek_map)})`
    + String.raw`|\\(?<blackboard>[${toCharClassContent(blackboard_map)}])`
    + String.raw`|\\(?<script>[${toCharClassContent(script_map)}])`,
  /|\b(?<root>(sq|cub)rt)\b/,
  String.raw`|\\(?<combining_macro>${combining_map_alt})\s(?<combining_arg>\\{(?<combining_arg_in_braces>.+?)\\}|.)`
    + String.raw`|\s?(?<combining>${combining_map_alt})`,
  /|(?<braket><(?<bra_content>[^=-\s].*?)\|(?:(?<braket_ket_content>.+?)>)?)/,
  /|(?<ket>\|(?<ket_content>[^-\s|][^|]*?)>)/,
  String.raw`|(?<operator>${toAlternation(operator_map)}`
    + String.raw`|(?<=^|\s)(?:${toAlternation(operator_delimited_map)})(?=\s|$))`,

  /*
    * NOTE: One argument has to be a reference to a `jsx.regexp.RegExp` object,
    *       otherwise `concat()` does not call `jsx.regexp.RegExp`, and `groups`
    *       is not defined.
    */
  _RegExp(
    String.raw`|(?:\\|\b)(?<operator_macro>${toAlternation(operator_macro_map)})`,
    "gs"
  )
);

/**
 * Return the Unicode equivalent for a LaTeX-like formula.
 *
 * @param {string} ascii
 * @return {string}
 *  The converted string.
 */
function toUnicode (ascii)
{
  const unicode = new _String(ascii).replace(
    rxASCII2UC,
    function (match) {
      const groups = this.groups;

      if (groups['letter_like'])
      {
        return _getProperty(letterlike_map, groups['letter_like']);
      }

      if (groups["subscript"])
      {
        let subscript_all_converted = true;

        const subscript_ASCII = groups['subscript_in_braces'] || groups['subscript_standalone'];
        const subscript_UC = new _String(subscript_ASCII).replace(
          new _RegExp('(?:\\\\)?(?<greek>beta)|.', 'gs'),
          function (subscriptMatch) {
            const groups = this.groups;
            const greek = groups['greek'];
            if (greek && greek in subscript_ASCII2UC_map)
            {
              return subscript_ASCII2UC_map[greek];
            }

            if (subscriptMatch in subscript_ASCII2UC_map)
            {
              return subscript_ASCII2UC_map[subscriptMatch];
            }

            if (/[4-9]/.test(subscriptMatch))
            {
              return String.fromCharCode(subscriptMatch.charCodeAt(0) - 0x30 + 0x2080);
            }

            if (subscriptMatch == ' ')
            {
              return subscriptMatch;
            }

            subscript_all_converted = false;

            return subscriptMatch;
          });

        if (!subscript_all_converted)
        {
          if (groups['subscript_in_braces'])
          {
            return `_{${toUnicode(subscript_ASCII)}}`;
          }

          return '_' + subscript_ASCII;
        }

        return subscript_UC;
      }

      if (groups["superscript"])
      {
        let superscript_all_converted = true;

        const superscript_ASCII = groups['superscript_in_braces'] || groups['superscript_standalone'];
        const superscript_UC = new _String(superscript_ASCII).replace(
          new _RegExp('(?:\\\\)?(?<greek>alpha|beta)|inf(?:ty)?|.', 'gs'),
          function (superscriptMatch) {
            const groups = this.groups;
            const greek = groups['greek'];
            if (greek && greek in superscript_ASCII2UC_map)
            {
              return superscript_ASCII2UC_map[greek];
            }

            if (superscriptMatch in superscript_ASCII2UC_map)
            {
              return superscript_ASCII2UC_map[superscriptMatch];
            }

            if (/[4-9]/.test(superscriptMatch))
            {
              return String.fromCharCode(superscriptMatch.charCodeAt(0) - 0x30 + 0x2070);
            }

            if (superscriptMatch == ' ')
            {
              return superscriptMatch;
            }

            superscript_all_converted = false;

            return superscriptMatch;
          });

        if (!superscript_all_converted)
        {
          if (groups['superscript_in_braces'])
          {
            return `^{${toUnicode(superscript_ASCII)}}`;
          }

          return '^' + superscript_ASCII;
        }

        return superscript_UC;
      }

      if (groups['greek'])
      {
        return greek_map[groups['greek']];
      }

      if (groups['blackboard'])
      {
        return _getProperty(blackboard_map, groups['blackboard']);
      }

      if (groups['script'])
      {
        return _getProperty(script_map, groups['script']);
      }

      if (groups["root"])
      {
        switch (match)
        {
          case "cubrt": return "∛";
          case "sqrt": return "√";
          default:
            return match;
        }
      }

      if (groups['combining_macro'])
      {
        return (groups['combining_arg_in_braces'] || groups['combining_arg'])
          + combining_map[groups['combining_macro']];
      }

      if (groups['combining']) {
        return combining_map[groups['combining']];
      }

      if (groups['braket'])
      {
        return `〈${toUnicode(groups['bra_content'])}|`
          + (groups['braket_ket_content']
              ? toUnicode(groups['braket_ket_content']) + '〉'
              : '');
      }

      if (groups['ket'])
      {
        return `|${toUnicode(groups['ket_content'])}〉`;
      }

      if (groups["operator"])
      {
        return _getProperty(operator_map, groups["operator"], false)
          || _getProperty(operator_delimited_map, groups["operator"]);
      }

      if (groups['operator_macro'])
      {
        return _getProperty(operator_macro_map, groups['operator_macro']);
      }

      return match;
    });

  return unicode;
}

/**
 * Update the Unicode control with the converted text.
 * @param {HTMLTextAreaElement} asciiControl
 */
function updateUnicode (asciiControl)
{
  asciiControl.form.elements['unicode'].value = toUnicode(asciiControl.value);
}

/**
 * Submit a formula to Google for calculation.
 *
 * @param {HTMLFormElement} form
 * @returns {boolean}
 *   `false` if the calculation windows could be opened, `true` otherwise.
 */
function calc (form)
{
  toASCII(form.elements["unicode"]);

  return !window.open(
    form.action + "?q=" + encodeURIComponent(form.elements["q"].value),
    form.target,
    "width=720,height=630,resizable");
}

/**
 * Insert the LaTeX-like sequence for the selected symbol into the ASCII control.
 * @param {HTMLButtonElement} insertButton
 */
function insertSymbol (insertButton)
{
  const form = insertButton.form;
  const asciiControl = form.elements['ascii'];
  const selectedValue = form.elements['symbol'].value;
  if (selectedValue != '') {
    const currentValue = asciiControl.value;
    asciiControl.value = currentValue.substring(0, asciiControl.selectionStart)
      + selectedValue + currentValue.substring(asciiControl.selectionEnd);
    updateUnicode(asciiControl);
  }
}

/**
 * Populate an `optgroup` element with items from a character map.
 *
 * @param {string} id
 *   ID of the option group
 * @param {Object} source
 *   Object mapping characters to macros
 * @param {string} prefix
 *   Text to precede the macro. The default is the empty string.
 * @param {string} suffix
 *   Text to succeed the macro. The default is the empty string.
 */
function populateOptionGroup (id, source, prefix, suffix)
{
  const optionGroup = document.getElementById(id);
  Object.entries(source)
    .forEach(([key, value]) => {
      const option = document.createElement('option');
      option.value = (prefix || '') + key + (suffix || '');
      option.text = value;
      optionGroup.appendChild(option);
    });
}

document.addEventListener('DOMContentLoaded', () => {
  /** @type HTMLOptGroupElement */
  populateOptionGroup('ogGreek', greek_map, '', ' ');
  populateOptionGroup('ogSubscripts', subscript_ASCII2UC_map, '_')
  populateOptionGroup('ogSuperscripts', subscript_ASCII2UC_map, '^');

  /* Microsoft Edge uses Alt+C to activate Copilot; work around this */
  if (/\bEdge?\b/.test(navigator.userAgent)) {
    const copyButton = document.getElementById('btCopy');
    copyButton.accessKey = 'o';
    copyButton.innerHTML = 'C<u>o</u>py';
  }
});
