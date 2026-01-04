# 💰 Personal Expense Tracker

A modern, comprehensive expense tracking dashboard built with Next.js 14, TypeScript, and Google Sheets integration.

## ✨ Features

- 📊 **Real-time KPI Dashboard** - Total spend, transactions, averages, and more
- 📈 **Monthly Trend Analysis** - Visual insights into spending patterns
- 🥧 **Category Breakdown** - Understand where your money goes
- 🔄 **Google Sheets Integration** - Seamless sync with your expense data
- 📱 **Mobile Responsive** - Access from any device
- 🎨 **Modern UI** - Built with Tailwind CSS

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Google Sheets

Follow the detailed guide in [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md)

**Quick setup:**
- Make your Google Sheet public
- Copy Sheet ID and GID from URL
- Create `.env.local` with your credentials

### 3. Set Up Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` with your values:

```env
NEXT_PUBLIC_SHEET_ID=your_sheet_id
NEXT_PUBLIC_SHEET_GID=your_gid
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
expense-tracker/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── expenses/
│   │   │       └── route.ts      # API endpoint for fetching data
│   │   ├── dashboard/
│   │   │   └── page.tsx          # Main dashboard page
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx              # Home page
│   │   └── globals.css           # Global styles
│   ├── components/
│   │   ├── KPICards.tsx          # KPI metrics display
│   │   ├── MonthlyChart.tsx      # Line chart for trends
│   │   └── CategoryPie.tsx       # Pie chart for categories
│   └── lib/
│       ├── types.ts              # TypeScript interfaces
│       ├── googleSheets.ts       # Google Sheets API client
│       └── dataProcessing.ts     # Data transformation logic
├── public/
│   └── favicon.ico               # Static assets
├── .env.local.example            # Environment variables template
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── tailwind.config.ts            # Tailwind config
├── next.config.js                # Next.js config
├── GOOGLE_SHEETS_SETUP.md        # Setup instructions
└── README.md                     # This file
```

## 📊 Google Sheet Format

Your Google Sheet should have these columns:

| Date | Category | Sub-Category | Description | Amount | Expense Type | Payment Method |
|------|----------|--------------|-------------|--------|--------------|----------------|
| 1/1/2025 | Shopping | Clothing | T-shirt | 500 | Wants | Credit Card |

## 🛠️ Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Data Source:** Google Sheets API
- **Date Handling:** date-fns

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy!

Your app will be live at: `https://your-project.vercel.app`

### Environment Variables for Production

Add these in Vercel Dashboard → Settings → Environment Variables:

```
NEXT_PUBLIC_SHEET_ID
NEXT_PUBLIC_SHEET_GID
```

## 🔒 Security Notes

- Never commit `.env.local` to version control
- Keep your service account credentials private
- Use environment variables for all sensitive data
- For public sheets, ensure they're read-only

## 📱 Mobile Access

Once deployed, you can:
- Access the dashboard from any device
- Bookmark the URL on your phone
- Continue using Google Forms for data entry
- View real-time analytics on the go

## 🐛 Troubleshooting

See [GOOGLE_SHEETS_SETUP.md](GOOGLE_SHEETS_SETUP.md) for detailed troubleshooting steps.

Common issues:
- **No data showing:** Check Sheet ID and GID
- **API errors:** Verify environment variables
- **Chart issues:** Check data format in sheet

## 🎯 Next Steps

- [ ] Add date range filters
- [ ] Implement search functionality
- [ ] Add export to PDF/CSV
- [ ] Create budget tracking features
- [ ] Add expense predictions
- [ ] Enable dark mode

## 📄 License

MIT License - feel free to use this for your personal projects!

## 🤝 Contributing

This is a personal project, but suggestions and improvements are welcome!

---

Built with ❤️ using Next.js and TypeScript
