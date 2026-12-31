# Second Look

A single page that reads a health insurance denial letter and tells you what it actually says.

Most denial letters are one page of codes and one line of policy language. The people who get those letters paid for the plan, and the letter is usually the only explanation they get. Second Look turns it into four things:

- what each denial code means, in plain words
- when the appeal window closes, counted from the dates in your own letter
- the list of documents and answers to ask the plan for
- an appeal letter you can edit and send

## How it reads a letter

Everything runs in the browser. Paste the text, and the page:

1. finds the claim adjustment reason codes, written as `CO-197`, `PR-1`, or `code 50`
2. finds dates in the three formats plans actually print, and the appeal window in days
3. pulls the claim number, member ID, date of service and plan name when they are labelled
4. counts the appeal deadline from the latest date in the letter plus the stated window

Nothing is sent anywhere. There is no server, no account, no analytics and no upload.

## What it does not do

It does not give legal or medical advice, and it does not guess your deadline. If the letter does not state a window, the page says so and tells you to ask for it in writing rather than inventing a number. Code meanings follow the standard claim adjustment reason code list; the letter's own wording always wins.

## Run it

Open `index.html`, or serve the folder:

    python3 -m http.server 8000

## Tests

    node test/parse.test.js

## Licence

MIT.
