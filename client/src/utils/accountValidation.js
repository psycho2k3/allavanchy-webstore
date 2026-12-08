// Name and password rules for customer accounts.
// Copy of server/src/utils/accountValidation.js (ES module). Keep in sync.

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 60;
const PASSWORD_MIN_LENGTH = 10;
// bcrypt only uses the first 72 bytes of a password.
const PASSWORD_MAX_LENGTH = 72;

// Letters (any language) separated by single spaces, hyphens, apostrophes
// or full stops: "Thandi", "Mary-Jane O'Neil", "J. R. Smith".
const NAME_PATTERN = /^\p{L}+(?:[ '’\-.]\s?\p{L}+)*\.?$/u;

const COMMON_PASSWORD_WORDS = [
    "password", "passw", "welcome", "letmein", "admin", "administrator",
    "qwerty", "qwertyuiop", "asdfgh", "zxcvbn", "iloveyou", "monkey",
    "dragon", "football", "baseball", "sunshine", "princess", "master",
    "shadow", "superman", "batman", "trustno", "login", "secret",
    "changeme", "allavanchy", "abc", "test", "user", "default"
];

const KEYBOARD_ROWS = [
    "qwertyuiop",
    "asdfghjkl",
    "zxcvbnm",
    "1234567890"
];

const normalizeName = (value) =>
    typeof value === "string"
        ? value.trim().replace(/\s+/g, " ")
        : "";

/**
 * Returns an error message, or "" when the name is valid.
 */
const validateName = (value) => {
    const name = normalizeName(value);

    if (!name) {
        return "Name is required";
    }

    if (name.length < NAME_MIN_LENGTH || name.length > NAME_MAX_LENGTH) {
        return `Name must be between ${NAME_MIN_LENGTH} and ${NAME_MAX_LENGTH} characters`;
    }

    if (/\d/.test(name)) {
        return "Name must not contain numbers";
    }

    if (!NAME_PATTERN.test(name)) {
        return "Name may only contain letters, spaces, hyphens and apostrophes";
    }

    const letters = name.replace(/[^\p{L}]/gu, "").toLowerCase();

    if (letters.length < 2) {
        return "Please enter your real name";
    }

    // "aaaa", "xxxxx"
    if (new Set(letters).size === 1) {
        return "Please enter your real name";
    }

    return "";
};

// True when the text has `length` characters in a row that step up or down
// by one (abcd, 4321) or follow a keyboard row (qwer, asdf).
const hasSequence = (text, length = 4) => {
    const lower = text.toLowerCase();

    for (let i = 0; i <= lower.length - length; i += 1) {
        const chunk = lower.slice(i, i + length);

        if (!/^[a-z0-9]+$/.test(chunk)) {
            continue;
        }

        let ascending = true;
        let descending = true;

        for (let j = 1; j < chunk.length; j += 1) {
            const diff = chunk.charCodeAt(j) - chunk.charCodeAt(j - 1);

            if (diff !== 1) ascending = false;
            if (diff !== -1) descending = false;
        }

        if (ascending || descending) {
            return true;
        }

        const reversed = [...chunk].reverse().join("");

        if (
            KEYBOARD_ROWS.some(
                (row) => row.includes(chunk) || row.includes(reversed)
            )
        ) {
            return true;
        }
    }

    return false;
};

const getPersonalWords = ({ name, email } = {}) => {
    const words = normalizeName(name)
        .toLowerCase()
        .split(/[^\p{L}]+/u);

    if (typeof email === "string" && email.includes("@")) {
        words.push(
            ...email.toLowerCase().split("@")[0].split(/[^a-z0-9]+/)
        );
    }

    return words.filter((word) => word.length >= 3);
};

const isCommonPassword = (password) => {
    const lower = password.toLowerCase();
    const lettersOnly = lower.replace(/[^a-z]/g, "");

    return COMMON_PASSWORD_WORDS.some(
        (word) =>
            lettersOnly === word ||
            (word.length >= 5 && lower.includes(word))
    );
};

/**
 * Every password rule with whether it passes. The sign-up form shows
 * these as a checklist.
 */
const getPasswordChecks = (password, context = {}) => {
    const value = typeof password === "string" ? password : "";
    const lower = value.toLowerCase();
    const personalWords = getPersonalWords(context);

    return [
        {
            id: "length",
            label: `${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} characters`,
            passed:
                value.length >= PASSWORD_MIN_LENGTH &&
                value.length <= PASSWORD_MAX_LENGTH
        },
        {
            id: "lowercase",
            label: "A lowercase letter",
            passed: /[a-z]/.test(value)
        },
        {
            id: "uppercase",
            label: "An uppercase letter",
            passed: /[A-Z]/.test(value)
        },
        {
            id: "number",
            label: "A number",
            passed: /\d/.test(value)
        },
        {
            id: "symbol",
            label: "A symbol (e.g. ! @ # ?)",
            passed: /[^A-Za-z0-9\s]/.test(value)
        },
        {
            id: "repeat",
            label: "No character repeated 3 times in a row",
            passed: value.length > 0 && !/(.)\1\1/.test(value)
        },
        {
            id: "sequence",
            label: "No sequences like 1234, abcd or qwer",
            passed: value.length > 0 && !hasSequence(value)
        },
        {
            id: "variety",
            label: "At least 6 different characters",
            passed: new Set(value).size >= 6
        },
        {
            id: "personal",
            label: "Doesn't contain your name or email",
            passed:
                value.length > 0 &&
                !personalWords.some((word) => lower.includes(word))
        },
        {
            id: "common",
            label: "Not a common password",
            passed: value.length > 0 && !isCommonPassword(value)
        }
    ];
};

/**
 * Returns the list of failed rule labels; empty when the password is valid.
 */
const validatePassword = (password, context = {}) =>
    getPasswordChecks(password, context)
        .filter((check) => !check.passed)
        .map((check) => check.label);

export {
    NAME_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
    normalizeName,
    validateName,
    hasSequence,
    getPasswordChecks,
    validatePassword
};
