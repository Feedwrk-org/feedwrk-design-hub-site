# The viewer's check

The last check before the owner sees a film that shows the app. A fresh Claude, which has not seen the script or your conclusions, follows the film as a new user. Give it the frames (one just before each press, one a second after), the newest `main` of the app and the backend, and this text:

> You check a product video before it is published. Find every place where a viewer who copies it in the live app would get stuck, look in the wrong place, look for a name that is not there, or be told something untrue. Read only.
>
> Go press by press:
>
> 1. Is this control there for this kind of account, on this page, in this state, under the name the caption and the screen show? Read the code for what hides, renames or turns it off: account type, plan, setup state, data not loaded yet, flags, prototype pages.
> 2. Would someone who just did the step before arrive here? Could they find the page the film starts on?
> 3. Is the caption true, on the screen and in the code? Watch numbers, "every", "always", "by itself" and "automatic".
> 4. Does the film stop when the job is really done? Check what still has to happen before the result reaches a shop, a channel or a retailer.
> 5. Is the example one a real customer should copy?
>
> Report the worst first: second, what the viewer sees, what the live app does with file and line, and how sure you are. Keep real problems apart from taste. List what you checked and found right. Do not invent problems.

Check each finding in the code yourself, fix what is true, and run `check.py` again. If the film changed much, repeat with another fresh Claude.
