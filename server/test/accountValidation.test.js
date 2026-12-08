const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const {
    normalizeName,
    validateName,
    hasSequence,
    getPasswordChecks,
    validatePassword
} = require("../src/utils/accountValidation");

const context = { name: "Thandi Mokoena", email: "thandi@example.com" };

const failedIds = (password, ctx = context) =>
    getPasswordChecks(password, ctx)
        .filter((check) => !check.passed)
        .map((check) => check.id);

describe("validateName", () => {
    it("accepts real names", () => {
        for (const name of [
            "Thandi Mokoena",
            "Mary-Jane O'Neil",
            "José Álvarez",
            "J. R. Smith",
            "Al"
        ]) {
            assert.equal(validateName(name), "", name);
        }
    });

    it("rejects empty names", () => {
        assert.equal(validateName(""), "Name is required");
        assert.equal(validateName("   "), "Name is required");
        assert.equal(validateName(undefined), "Name is required");
    });

    it("rejects names with numbers", () => {
        assert.equal(validateName("12345"), "Name must not contain numbers");
        assert.equal(validateName("John2"), "Name must not contain numbers");
    });

    it("rejects symbols and bad punctuation", () => {
        assert.match(validateName("@@@"), /only contain letters/);
        assert.match(validateName("John --Smith"), /only contain letters/);
        assert.match(validateName("John_Smith"), /only contain letters/);
    });

    it("rejects names that are too short or too long", () => {
        assert.match(validateName("J"), /between/);
        assert.match(validateName("a".repeat(61)), /between/);
    });

    it("rejects one repeated letter", () => {
        assert.equal(validateName("aaaa"), "Please enter your real name");
    });

    it("collapses extra spaces", () => {
        assert.equal(normalizeName("  Thandi    Mokoena "), "Thandi Mokoena");
    });
});

describe("hasSequence", () => {
    it("finds ascending, descending and keyboard runs", () => {
        assert.equal(hasSequence("x1234y"), true);
        assert.equal(hasSequence("abcd"), true);
        assert.equal(hasSequence("ZYXW"), true);
        assert.equal(hasSequence("qwer"), true);
        assert.equal(hasSequence("fdsa"), true);
    });

    it("ignores short or broken runs", () => {
        assert.equal(hasSequence("a1b2c3"), false);
        assert.equal(hasSequence("abc!"), false);
        assert.equal(hasSequence("Kx7#mPq2"), false);
    });
});

describe("validatePassword", () => {
    it("accepts a strong password", () => {
        assert.deepEqual(validatePassword("Kx7#mPq2!vL", context), []);
    });

    it("requires length", () => {
        assert.ok(failedIds("Kx7#mP").includes("length"));
        assert.ok(failedIds(`Kx7#${"mPq2!vLt".repeat(10)}`).includes("length"));
    });

    it("requires each character type", () => {
        assert.ok(failedIds("kx7#mpq2!vl").includes("uppercase"));
        assert.ok(failedIds("KX7#MPQ2!VL").includes("lowercase"));
        assert.ok(failedIds("Kxr#mPqz!vL").includes("number"));
        assert.ok(failedIds("Kx7tmPq2rvL").includes("symbol"));
    });

    it("rejects repeated characters", () => {
        assert.ok(failedIds("Kx7#mPPP2!vL").includes("repeat"));
    });

    it("rejects sequences", () => {
        assert.ok(failedIds("Kx#1234mPv!").includes("sequence"));
        assert.ok(failedIds("Qwer#9tyLmz").includes("sequence"));
    });

    it("rejects low variety", () => {
        assert.ok(failedIds("Ab1!Ab1!Ab1!").includes("variety"));
    });

    it("rejects the person's name or email", () => {
        assert.ok(failedIds("Thandi#20x5Lm").includes("personal"));
        assert.ok(failedIds("xMokoena#7Lq").includes("personal"));
    });

    it("rejects common passwords", () => {
        assert.ok(failedIds("Password!93x").includes("common"));
        assert.ok(failedIds("W3lcome!Welcome").includes("common"));
    });

    it("treats non-strings as failing every rule", () => {
        assert.equal(validatePassword(undefined).length, getPasswordChecks("").length);
    });
});
