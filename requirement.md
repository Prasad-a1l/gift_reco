1. 📌 Core Functional Requirements
a. User Input Form
Inputs required:

Gender: Male, Female, Other

Age: Numeric input (e.g., 0–100)

Relation: Dropdown (e.g., Friend, Father, Mother, Partner, Colleague)

Profession: Text or dropdown with autocomplete (e.g., Student, Doctor, Engineer)

Hobbies/Interests: Multi-select or tag input (e.g., Reading, Sports, Gaming)

Occasion: Dropdown (e.g., Birthday, Anniversary, Graduation)

Budget: Slider or numeric input (e.g., ₹500 – ₹5000)

b. Gift Recommendation
Triggered on form submission

Sends structured input to Gemini API with prompt

Receives gift suggestions in natural language or JSON

Parses and displays gift recommendations

c. Recommendation Output
Display gift suggestions with:

Title/Name

Short Description

(Optional) Price Range

(Optional) Link/Image placeholder

d. Actions on Results
Button to regenerate recommendations

Option to save/share recommendation (e.g., share via WhatsApp or copy to clipboard)

2. 💻 Technical Requirements
a. Frontend
Built using React Native with Expo

Pages/Screens:

Home/Input Form

Recommendation Result Screen

(Optional) Saved Recommendations

b. Gemini API Integration
Use Google Gemini API Key

Send input via prompt or JSON

Handle response parsing

Error handling for API rate limits, failures

c. Networking
Use Axios or native fetch() for API requests

Handle loading states and retry options

d. State Management
Use useState, useEffect, or Context API for managing app state

3. 🎨 UI/UX Requirements
Clean, responsive layout for both Android and iOS

Intuitive and touch-friendly form

Loading spinner during API request

Error messages (e.g., missing fields, API error)

Feedback on empty or irrelevant results

4. 📦 Optional Features (Phase 2)
User Authentication (Login/Signup)

Local storage (AsyncStorage) for saved history

Theme support (Dark/Light mode)

Push notifications (e.g., for special gifting ideas)

5. 🛠️ Tools & Libraries
React Native

Expo for build/deployment

Axios (API requests)

React Navigation (navigation)

Formik / React Hook Form (form handling)

React Native Paper / NativeBase (UI components)