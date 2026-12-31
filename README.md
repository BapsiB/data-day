# Data Day

A data journal for iOS and Android. You choose the questions, answer them every day, and watch your answers grow into a landscape.

<p align="center">
  <img src="docs/screenshots/journal.png" width="24%" alt="The journal: today's questions, with the last week above them">
  <img src="docs/screenshots/answer.png" width="24%" alt="Answering a question by raising a mountain">
  <img src="docs/screenshots/overview.png" width="24%" alt="All the questions drawn as one mountain landscape">
  <img src="docs/screenshots/question.png" width="24%" alt="One question over three months, with its distribution">
</p>

## Features

- **Your own questions.** Each has a colour and one of five types:

  | Type | Example |
  | --- | --- |
  | Yes / no | did i go outside? |
  | Quantity | how many coffees did i drink? |
  | Intensity | what's my energy level? |
  | Colour | what's the colour of my mood? |
  | Notes | dream notes |

- **Quick daily answers.** The play button goes through whatever is still unanswered, and a ring shows how much of the day is done. You can go back and fill in earlier days.
- **Landscapes.** The overview draws your questions as mountains on one timeline. Open a question to see it over a month, three months, a year or all time, compare it with another one, and see how its answers are spread.
- **Backup and export.** Share a full JSON backup, restore it by pasting it back, or export a CSV for a spreadsheet.
- **AI analytics (experimental).** Ask questions about your data in plain language. This needs the [server](#server-optional).

<p align="center">
  <img src="docs/screenshots/edit.png" width="24%" alt="Reordering and editing the questions">
  <img src="docs/screenshots/editor.png" width="24%" alt="Editing an intensity question">
</p>

## Privacy

The journal is stored on the device. Asking a question in AI analytics sends your whole journal, notes included, to the server, which uploads it to OpenAI.

## Getting started

You need Node 22.11 or later and the [React Native environment](https://reactnative.dev/docs/set-up-your-environment) for the platform you want to run. iOS also needs Ruby, for CocoaPods.

```bash
npm install
```

### iOS

```bash
bundle install
```

```bash
cd ios && LANG=en_US.UTF-8 bundle exec pod install
```

Then, from the root of the project:

```bash
npm run ios
```

### Android

```bash
npm run android
```

Both commands start Metro if it isn't running. In VS Code, the launch configurations in [.vscode/launch.json](.vscode/launch.json) run Debug and Release builds on either platform.

## Tests

```bash
npm test
```

```bash
npm run lint
```

## Project structure

| Path | Contents |
| --- | --- |
| [App.js](App.js) | Navigation and tabs |
| [js/dataManager.tsx](js/dataManager.tsx) | Questions and answers, saved with AsyncStorage |
| [js/questionsScreens/](js/questionsScreens) | The journal |
| [js/answerScreen.jsx](js/answerScreen.jsx), [js/answerComponents/](js/answerComponents) | Answering each type of question |
| [js/questionEditor/](js/questionEditor) | Creating and editing questions |
| [js/dataVizzScreen/](js/dataVizzScreen) | Landscapes, charts and AI analytics |
| [js/theme.js](js/theme.js), [js/ui/](js/ui) | Colours, fonts and shared components |
| [serverNodejs/](serverNodejs) | The optional server |

## Server (optional)

Only accounts and AI analytics use it. It is an Express app that needs MySQL and an OpenAI API key.

1. Create a MySQL database named `my_data_db` with a `users` table that has `id`, `username` and `password` columns. `password` holds a bcrypt hash.
2. Copy [serverNodejs/.env.example](serverNodejs/.env.example) to `serverNodejs/.env` and fill it in.
3. Start it on port 3000:

   ```bash
   cd serverNodejs && npm install && npm start
   ```

4. Point `apiRoot` in [js/sharedConstants.js](js/sharedConstants.js) to your server.
