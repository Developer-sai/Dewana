// Type definitions for Dewana Mobile

export interface User {
    id: string;
    email?: string;
    user_metadata?: {
        name?: string;
        full_name?: string;
        avatar_url?: string;
    };
    created_at: string;
}

export interface Session {
    access_token: string;
    refresh_token: string;
    user: User;
}

export interface Event {
    id: string;
    event_name: string;
    event_type: string;
    start_date: string;
    end_date: string | null;
    cover_image_url: string | null;
    status: string;
    view_count: number;
    slug: string;
    user_id: string;
    host_names?: string | null;
    description?: string | null;
    venue_name?: string | null;
    venue_address?: string | null;
    dress_code?: string | null;
    rsvp_enabled?: boolean;
}

export interface SubEvent {
    id: string;
    event_id: string;
    name: string;
    date_time: string;
    location_name: string | null;
}

export interface Profile {
    id?: string;
    user_id: string;
    first_name?: string;
    last_name?: string;
    name?: string;
    updated_at?: string;
}

export interface RSVP {
    id: string;
    event_id: string;
    guest_name: string;
    guest_email: string;
    guest_phone?: string | null;
    status: 'yes' | 'no' | 'maybe';
    num_guests: number;
    message?: string;
    submitted_at: string;
    checked_in?: boolean;
    checked_in_at?: string | null;
}

export interface Notification {
    id: string;
    user_id: string;
    title: string;
    message: string;
    type: 'event_invite' | 'rsvp_alert' | 'reminder' | 'system' | 'event_update';
    created_at: string;
    read: boolean;
    event_id?: string;
}

// Navigation types
export type RootDrawerParamList = {
    Dashboard: undefined;
    Profile: undefined;
    Settings: undefined;
    Notifications: undefined;
    FAQ: undefined;
    Contact: undefined;
    Terms: undefined;
    Privacy: undefined;
    About: undefined;
    CreateEvent: undefined;
};

export type RootStackParamList = {
    Splash: undefined;
    Login: undefined;
    Main: undefined;
    CreateEvent: undefined;
    EditEvent: { eventId: string };
    EventView: { eventId?: string; slug?: string };
    CheckIn: { eventId: string };
};

// Auth context types
export interface AuthContextType {
    user: User | null;
    session: Session | null;
    loading: boolean;
    signInWithGoogle: () => Promise<void>;
    signOut: () => Promise<void>;
}
