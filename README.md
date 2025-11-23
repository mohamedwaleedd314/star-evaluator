<<<<<<< HEAD
# ⭐ Star Committee Evaluator

A professional, feature-rich evaluation form builder for committee recruitment and candidate assessment. Built with React, TypeScript, and Vite.

## ✨ Features

### Core Functionality
- **Dynamic Form Builder**: Create custom evaluation forms with configurable technical questions
- **Real-time Preview**: See your form as you build it with live updates
- **Auto-save**: All data automatically saved to localStorage
- **Google Sheets Integration**: Direct submission to Google Sheets via Apps Script
- **Multiple Export Formats**: Export to Excel, PDF, or Print

### Professional Features
- **Session History**: Track all candidates evaluated in the current session
- **Search & Filter**: Quickly find candidates in history by name, role, or decision
- **Statistics Dashboard**: View real-time analytics (total, accepted, rejected, average scores)
- **Toast Notifications**: Beautiful, non-intrusive notifications for all actions
- **Keyboard Shortcuts**: 
  - `Ctrl/Cmd + S`: Save to Google Sheets
  - `Ctrl/Cmd + E`: Export to Excel
  - `Ctrl/Cmd + P`: Print
  - `Ctrl/Cmd + N`: New Candidate
- **Data Validation**: Comprehensive validation before saving
- **Import/Export Configuration**: Save and load form configurations
- **Responsive Design**: Works beautifully on all screen sizes
- **Professional UI**: Modern, dark theme with purple accent colors

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000` (or the port shown in terminal)

### Build for Production

```bash
npm run build
npm run preview
```

## 📖 Usage Guide

### Initial Setup

1. **Configure Committee Details:**
   - Enter Committee Name
   - Set Role/Purpose
   - Add Head Name
   - Set Interview Date

2. **Set Up Google Sheets Integration (Optional):**
   - Click "Setup Guide" in the configuration panel
   - Follow the instructions to create a Google Apps Script
   - Paste the Web App URL into the submission URL field

3. **Add Technical Questions:**
   - Click "Add Question" to create custom technical assessment questions
   - Set maximum points for each question
   - Questions can be added, edited, or removed dynamically

### Evaluating Candidates

1. **Fill Member Information:**
   - Enter candidate name and applied role
   - Add contact/communication notes

2. **Quick Evaluation:**
   - Rate candidate on 5 criteria (0-10 points each):
     - First Impression
     - Commitment Level
     - Time Management
     - Communication Style
     - Ability to Learn

3. **SWOT Analysis:**
   - Document Strengths, Weaknesses, Opportunities, and Threats

4. **Technical Assessment:**
   - Answer each technical question
   - Assign points based on candidate responses
   - Add detailed answer summaries

5. **Final Decision:**
   - Add team fit and feedback notes
   - Select final decision: Accept, Waiting List, or Reject
   - Sign off as evaluator

### Saving & Exporting

- **Save to Google Sheets**: Click "Sheets" button (requires URL configuration)
- **Export to Excel**: Click "Excel" button to download current evaluation
- **Export to PDF**: Click "PDF" button for a formatted PDF document
- **Print**: Click "Print" button for printer-friendly output
- **Export Session**: Export all candidates from current session to Excel

### Session History

- View all candidates evaluated in the current session
- Search by name, role, or decision
- View statistics: total candidates, acceptance rate, average scores
- Export entire session to Excel

### Configuration Management

- **Export Config**: Save your form configuration (questions, committee details) as JSON
- **Import Config**: Load a previously saved configuration

## 🎨 Customization

### Brand Colors

The app uses a custom color scheme defined in `index.html`:
- Primary: `#8b5cf6` (Purple)
- Dark: `#120f18`
- Black: `#0a0a0a`
- Accent: `#a78bfa`

### Technical Questions

Add unlimited custom technical questions with:
- Custom question text
- Configurable maximum points
- Answer text areas for detailed notes

## 📁 Project Structure

```
star-commitee-evaluator/
├── components/
│   ├── FormEditor.tsx      # Configuration panel
│   ├── FormPreview.tsx     # Main evaluation form
│   ├── SessionHistory.tsx  # History sidebar
│   ├── Toast.tsx           # Notification system
│   ├── WelcomePage.tsx     # Landing page
│   └── Icons.tsx           # SVG icon components
├── App.tsx                 # Main application component
├── types.ts                # TypeScript type definitions
├── index.tsx               # React entry point
├── index.html              # HTML template
├── index.css               # Global styles
├── vite.config.ts          # Vite configuration
└── package.json            # Dependencies
```

## 🔧 Technologies Used

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling (via CDN)
- **html2canvas** - PDF generation
- **jsPDF** - PDF creation
- **SheetJS (XLSX)** - Excel export

## 📝 Notes

- All data is stored locally in browser localStorage
- Google Sheets integration requires a properly configured Apps Script
- PDF export requires html2canvas and jsPDF libraries (loaded via CDN)
- Excel export requires SheetJS library (loaded via CDN)

## 🐛 Troubleshooting

### App won't start
- Ensure Node.js is installed: `node --version`
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`

### Google Sheets not saving
- Verify the Apps Script URL is correct
- Check that the script is deployed as a Web App
- Ensure "Who has access" is set to "Anyone"

### Export not working
- Ensure all CDN libraries are loaded (check browser console)
- Try refreshing the page
- Check browser console for errors

## 📄 License

This project is private and confidential.

## 👥 Support

For issues or questions, please contact the development team.

---

**Built with ❤️ for Star Committee**
=======
# star-commitee-evaluator
star-commitee-evaluator
>>>>>>> 1bf79c1be9ab7c70d80d1cf9be31077649abf655
