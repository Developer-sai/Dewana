# Dewana - Event Management Platform

A modern event management platform with both web and mobile applications, sharing a common Supabase backend.

## 📁 Project Structure

```
Dewana/
├── Dewana Web/      # React + Vite web application
└── Dewana Mobile/   # React Native Expo mobile app
```

## 🌐 Dewana Web

A React-based web application built with:
- **Vite** - Fast build tool
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Shadcn UI** - Component library
- **Supabase** - Backend & Auth
- **React Router** - Navigation

### Getting Started (Web)

```bash
cd "Dewana Web"
npm install
npm run dev
```

## 📱 Dewana Mobile

A React Native mobile application built with:
- **Expo** - Development framework
- **TypeScript** - Type safety
- **React Navigation** - Drawer + Stack navigation
- **Supabase** - Backend & Auth
- **Expo Camera** - QR scanning

### Getting Started (Mobile)

```bash
cd "Dewana Mobile"
npm install
npx expo start
```

Scan the QR code with Expo Go app on your phone.

## ✨ Features

| Feature | Web | Mobile |
|---------|-----|--------|
| Google Sign-In | ✅ | ✅ |
| Create Event (4-step wizard) | ✅ | ✅ |
| Edit Event | ✅ | ✅ |
| View Event with RSVP | ✅ | ✅ |
| Guest Check-In (QR) | ✅ | ✅ |
| Dashboard | ✅ | ✅ |
| Notifications | ✅ | ✅ |
| Profile Management | ✅ | ✅ |
| Dark Mode | ✅ | ✅ |
| About/FAQ/Contact/Terms/Privacy | ✅ | ✅ |

## 🔧 Configuration

Both apps require Supabase credentials:

### Web (`Dewana Web/src/integrations/supabase/client.ts`)
```typescript
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
```

### Mobile (`Dewana Mobile/src/lib/supabase.ts`)
```typescript
const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
```

## 📄 License

MIT License
