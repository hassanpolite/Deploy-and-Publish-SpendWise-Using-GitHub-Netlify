# SpendWise

A simple personal budget and expense tracker that runs in the browser.

**Live website:** https://YOUR-SITE-NAME.netlify.app *(replace with your Netlify URL)*
**GitHub repository:** https://github.com/hassanpolite/spendwise

---

## Project Description

SpendWise helps you see where your money goes each month. You record income and expenses, set a monthly budget, and the app shows your balance, how much of the budget you have used, and which categories take most of your money.

Features:
- Add, edit and delete income and expense transactions (description, amount in KSh, date, category)
- Monthly summary of income, expenses and balance, with a month picker to view past months
- Monthly budget with a progress bar that warns at 80% and turns red when you go over budget
- "Where the money went" breakdown of expenses by category
- Filter transactions by category
- Export a month's transactions as a CSV file (opens in Excel or Google Sheets)
- Form validation with clear error messages
- Data saved automatically in the browser with `localStorage`, so it is still there after a refresh
- Responsive layout that works on phones and computers

All data stays on the user's device. There is no server, database or login.

## Technologies Used

| Technology | Used for |
|---|---|
| HTML5 | Page structure, forms and accessible labels |
| CSS3 | Layout (Flexbox and Grid), responsive design with media queries |
| JavaScript (ES6) | App logic, DOM updates, form validation, CSV export |
| Web Storage API (`localStorage`) | Saving transactions and budgets in the browser |
| Git and GitHub | Version control and hosting the source code |
| Netlify | Hosting the live website with automatic deployment from GitHub |

## Project Structure

```
SpendWise/
├── index.html     # page structure
├── style.css      # styles and responsive layout
├── script.js      # app logic and localStorage
├── images/
│   └── logo.svg   # logo and favicon
├── .gitignore     # files Git should not track
└── README.md
```

All paths are relative (for example `style.css` and `images/logo.svg`), so the site works the same locally and on Netlify. `index.html` is in the root folder, which is where Netlify looks for it.

## GitHub Repository Information

- **Repository:** https://github.com/hassanpolite/spendwise
- **Visibility:** Public
- **Default branch:** `main`. Every push to `main` triggers a new Netlify deployment.
- **To run locally:** download or clone the repository and open `index.html` in a browser. No installation is needed.

```bash
git clone https://github.com/hassanpolite/spendwise.git
cd spendwise
# open index.html in your browser
```

## Live Netlify Website URL

**https://YOUR-SITE-NAME.netlify.app** *(replace with your Netlify URL)*

## Deployment Process Summary

1. **Prepared the project.** Checked that `index.html` was in the root folder, that every file path was relative, and that file names matched exactly (Netlify's servers are case-sensitive, so `Style.css` and `style.css` are different files). Added a `.gitignore`.
2. **Tested locally.** Opened `index.html` in a browser and checked every feature and the browser console for errors.
3. **Created a public GitHub repository** named `spendwise`, without a README, `.gitignore` or license, so the first push would not be rejected.
4. **Pushed the code with Git** from inside the project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: SpendWise"
   git branch -M main
   git remote add origin https://github.com/hassanpolite/spendwise.git
   git push -u origin main
   ```
5. **Connected Netlify to GitHub.** On Netlify: **Add new site → Import an existing project → GitHub →** chose the `spendwise` repository. Because this is a plain HTML/CSS/JavaScript site, the build command was left empty and the publish directory was the root (`.`). Then clicked **Deploy**.
6. **Renamed the site** in **Site configuration → Change site name** to get a readable URL.
7. **Tested the live site** on a computer and a phone: adding, editing and deleting transactions, the budget warnings, the category filter, CSV export, and that data was still there after a refresh. Also checked the browser console for errors.
8. **Tested automatic deployment.** Changed the version in the footer from `v1.0` to `v1.1`, then committed and pushed:
   ```bash
   git add .
   git commit -m "Update version to v1.1"
   git push
   ```
   Netlify started a new deploy by itself (visible under **Deploys**), and the live site showed `v1.1` about a minute later. No manual upload was needed.
9. **Added the live URL to this README** and pushed again.

## Challenges Encountered During Deployment

*(Edit this section to match exactly what happened to you.)*

- **Uploading through the GitHub website left out folders.** Using "Add file → Upload files" with the file picker uploaded only the files, not the `images/` folder. Using Git from the terminal (`git add .`) solved it, because it adds every file and folder.
- **Running Git in the wrong folder.** Running `git init` and `git add .` in my user folder made Git try to add my whole computer profile (AppData, Documents, and so on). I stopped before committing, deleted the extra `.git` folder, and learned to run `dir` (Windows) or `ls` first to check I am inside the project folder.
- **First push rejected.** A repository created with a README or license already has a commit, so the first `git push` was rejected. Creating the repository empty, or running `git pull origin main --allow-unrelated-histories` first, fixed it.
- **Files one folder too deep.** Unzipping created `SpendWise/SpendWise/`. If the outer folder is pushed, `index.html` is not in the repository root and Netlify shows "Page not found". The fix is to push from the folder that directly contains `index.html`.
- **Case-sensitive file names.** A path that worked on Windows (for example `Images/logo.svg` vs `images/logo.svg`) can break on Netlify, because its servers treat upper and lower case as different. All names were made lowercase and matching.

## Lessons Learned

- Git, GitHub and Netlify work as a pipeline: I write code, `git push` sends it to GitHub, and Netlify builds and publishes it automatically. Continuous deployment means I never upload files by hand.
- Always check which folder the terminal is in before running Git commands, and check `git status` before every commit.
- A `.gitignore` file keeps unwanted files (system files, editor settings, secrets such as `.env`) out of a public repository.
- Relative paths and consistent, lowercase file names make a site work the same on my computer and on the server.
- Testing the live site matters: a site can work locally and still break online (wrong paths, missing files, caching). Netlify's deploy log and the browser console show what went wrong.
- Small, clear commit messages make it easy to see what each deployment changed, and Netlify keeps old deploys so a bad change can be rolled back.

## Author

Hassan Aden Issack - Software Engineering student, USIU-Africa
