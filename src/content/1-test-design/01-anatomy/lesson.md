Testing is asking a question of software and checking the answer. A **test case** is one such question, written down so that anyone can ask it again and get the same verdict.

## The four parts

Every useful test case has the same skeleton:

1. **Preconditions.** The state things must be in before you start. *A registered user exists and is signed out.*
2. **Steps.** The exact actions and input values. *Enter `sam@example.com` and the password `wrong-pass1`, then press Sign in.*
3. **Expected result.** What the software should do, decided **before** you run the test. *The message "Email or password is incorrect" appears and the user stays signed out.*
4. **Actual result.** What happened when you ran it. Pass if it matches the expected result, fail if not.

## Where the expected result comes from

The expected result comes from a requirement, a specification, or an agreed understanding of what users need. It never comes from watching what the software does and writing that down. A test built that way can only confirm that the software does whatever it does.

The thing that tells you the right answer is called the **test oracle**. No oracle, no test: just a demonstration.

## What makes a test case good

- **One reason to fail.** If a test checks five things and fails, you still have to find out which one broke.
- **Specific.** "Enter an invalid email" leaves the tester to guess. "Enter `sam@example`" does not.
- **Repeatable.** The same steps give the same verdict tomorrow, on another machine, run by another person.
- **Independent.** It does not rely on another test having run first.

## Testing cannot prove there are no bugs

You can never run every possible input. A signup form with one 64-character password field already has more possible inputs than there are atoms in the universe. So testing is a sampling problem: pick the few cases most likely to reveal a problem. The rest of this track is about picking well.
