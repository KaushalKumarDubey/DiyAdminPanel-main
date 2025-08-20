# DIY Admin Panel

A comprehensive React-based admin panel for managing travel itineraries, user management, order processing, and content management. Built with modern React technologies and Ant Design components.

## 🚀 Features

### Core Functionality

- **Dashboard**: Analytics and overview of key metrics
- **User Management**: Complete user listing and profile management
- **Plans Management**: Manage packages and validity
- **Order Management**: Process orders, handle refunds, and track order details
- **Content Management**: Blog posts, and collections
- **Custom Services**: Custom order management and slot availability
- **Coupon System**: Discount and promotional code management
- **Review System**: Plan and itinerary reviews management

### Technical Features

- **Responsive Design**: Mobile-friendly interface
- **Authentication**: Protected routes with token-based auth
- **Real-time Updates**: Live data synchronization
- **Toast Notifications**: User feedback and error handling
- **Data Visualization**: Charts and analytics
- **Search & Filter**: Advanced data filtering capabilities

## 🛠️ Tech Stack

- **Frontend**: React 19.1.0
- **UI Framework**: Ant Design 5.24.8
- **State Management**: Zustand 5.0.3
- **Routing**: React Router DOM 7.5.1
- **HTTP Client**: Axios 1.8.4
- **Charts**: Recharts 2.15.3, Chart.js 4.4.9
- **Date Handling**: Day.js, Moment Timezone
- **Notifications**: React Toastify 11.0.5
- **Build Tool**: Create React App

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (version 16 or higher)
- **npm** (comes with Node.js)
- **Git** (for cloning the repository)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd DiyAdminPanel
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

The project uses environment-based API configuration. Update the API endpoints in `src/config/constants.js`:

```javascript
const constant = {
  ENV: 1, // 1: DEV, 2: STAGE, 3: PROD
  API_URL: {
    DEV: "https://your-dev-api.com/api/",
    PROD: "https://your-prod-api.com/api/",
  },
};
```

### 4. Start Development Server

```bash
npm start
```

The application will open at [http://localhost:3000](http://localhost:3000)

### 5. Build for Production

```bash
npm run build
```

## 📁 Project Structure

```
src/
├── api/                    # API configuration and requests
│   ├── common.js          # Common API functions
│   └── index.js           # API request handler
├── components/            # Reusable UI components
│   ├── css/              # Component-specific styles
│   ├── Layout.js         # Main layout wrapper
│   ├── Sidebar.js        # Navigation sidebar
│   ├── Topbar.js         # Header component
│   └── ...               # Other components
├── config/               # Configuration files
│   └── constants.js      # App constants and API URLs
├── data/                 # Mock data (if any)
├── pages/                # Page components
│   ├── Dashboard.js      # Main dashboard
│   ├── UserList.js       # User management
│   ├── PlanList.js       # Travel plans
│   ├── ItineraryList.js  # Itinerary management
│   └── ...               # Other pages
├── store/                # State management
│   └── useStore.js       # Zustand store
└── App.js                # Main app component
```

## 🔐 Authentication

The application uses token-based authentication:

1. **Login**: Navigate to `/signin` to authenticate
2. **Protected Routes**: All routes except `/signin` require authentication
3. **Token Storage**: Authentication tokens are stored in Zustand state
4. **Auto-redirect**: Unauthorized requests redirect to login

## 📊 Available Pages

### Dashboard (`/`)

- Overview of key metrics
- Analytics and charts
- Quick access to main features

### User Management (`/users`)

- View all users
- User details and profiles
- Add/edit user information

### Plans (`/plans`)

- Manage packages
- Plan details and pricing
- Plan status management

### Itineraries (`/itineraries`)

- Travel itinerary management
- Route planning
- Itinerary details

### Order Management

- **Order Creation** (`/order-management/creation`)
- **Refunds** (`/order-management/refund`)
- **Order Details** (`/order-details/:orderId`)

### Custom Services (`/custom`)

- **Management** (`/custom/management`)
- **Custom Orders** (`/custom/custom-order`)
- **Available Limits** (`/custom/available-limits`)

### Content Management

- **Blogs** (`/blogs`)
- **Reviews** (`/reviews`)
- **Collections** (`/collections`)
- **Coupons** (`/coupons`)

### Profile (`/profile`)

- User profile management
- Account settings

## 🎨 Styling

The project uses a combination of:

- **Ant Design**: Primary UI components
- **Custom CSS**: Component-specific styles in `src/components/css/`
- **Responsive Design**: Mobile-first approach

## 🔧 Development

### Available Scripts

- `npm start` - Start development server
- `npm test` - Run test suite
- `npm run build` - Build for production
- `npm run eject` - Eject from Create React App (one-way operation)

### Code Organization

- **Components**: Reusable UI elements
- **Pages**: Main application views
- **API**: Backend communication layer
- **Store**: Global state management
- **Config**: Application configuration

### Adding New Features

1. Create new page component in `src/pages/`
2. Add route in `src/App.js`
3. Create API functions in `src/api/`
4. Add navigation item in `src/components/Sidebar.js`
5. Style components using Ant Design or custom CSS

## 🚀 Deployment

### Build Process

```bash
npm run build
```

This creates a `build` folder with optimized production files.

### Deployment Options

- **Static Hosting**: Netlify, Vercel, GitHub Pages
- **Cloud Platforms**: AWS S3, Google Cloud Storage
- **Traditional Hosting**: Apache, Nginx

### Environment Variables

For production deployment, consider using environment variables for:

- API endpoints
- Authentication tokens
- Feature flags

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is proprietary software. All rights reserved.

## 🆘 Support

For support and questions:

- Check the documentation
- Review existing issues
- Contact the development team

## 🔄 Updates

Keep the project updated by regularly running:

```bash
npm update
```

Check for security vulnerabilities:

```bash
npm audit
```

---

**Note**: This is a production-ready admin panel. Make sure to configure proper authentication and API endpoints before deployment.
