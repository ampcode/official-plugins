<!--
Example: a plan that asks for one decision.
Pattern: the first paragraph gives the plan, its size, and the one decision the reader owes, with
a recommendation and the default used without an answer. The second says why now. The approach
is a paragraph. Only the steps are a list, because the reader will tick them off. Rejected
options and the main risk get a sentence each in prose. It fits on one screen, so it has no
headings.
The project, names, and numbers are placeholders. Copy the shape, not the subject or the
sentences.
-->

Browsers will upload files straight to storage with signed links, so our API servers stop carrying file data. The work takes about a week behind a flag. Priya, one decision is yours: keep the 100 MB limit for launch, or raise it to 2 GB. I recommend keeping 100 MB and raising it later once we see real usage, and I'll go with that unless you say otherwise by Thursday.

Large uploads now cause most of the API servers' memory spikes: all four out-of-memory restarts last month happened during uploads over 500 MB. A higher limit is cheap for us once uploads skip our servers, and three enterprise customers have asked for 1 GB. It would also add about $400 a month in storage, which is why I'd wait.

The browser asks the API for a signed link, sends the file straight to the storage bucket with it, and then tells the API the upload finished. The API checks that the file exists and records it. A bucket rule deletes any file the browser never confirms after a day.

- [ ] Add the endpoint that returns a signed link, limited to the user's own folder
- [ ] Switch the web uploader to signed links behind the `direct-uploads` flag
- [ ] Add the bucket rule that deletes unconfirmed files after 24 hours
- [ ] Turn the flag on for our workspace, then 10% of users, then everyone
- [ ] Remove the old upload route two weeks later

It is done when no file data passes through the API servers and upload failures stay under today's 0.4%. Streaming uploads through the API would also fix memory, but it keeps file data on our servers and our bandwidth bill. The main risk is company networks that block the storage domain; a rise in failed uploads from enterprise workspaces at the 10% stage would show it first.
