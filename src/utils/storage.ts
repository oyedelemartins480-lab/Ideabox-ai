import { User, Idea, Message, Roadmap } from "../types";

// Key declarations
const USERS_KEY = "ideabox_users";
const CURRENT_USER_KEY = "ideabox_current_user";
const IDEAS_KEY = "ideabox_ideas";

interface StoredUser extends User {
  passwordHash: string; // Plain-coded or simple hash for local simulation
}

// 1. Authentic Authentication Methods
export function getStoredUsers(): StoredUser[] {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getCurrentUser(): User | null {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  return data ? JSON.parse(data) : null;
}

export function setCurrentUser(user: User | null) {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function registerUser(username: string, email: string, psw: string): { success: boolean; error?: string; user?: User } {
  const users = getStoredUsers();
  const cleanedEmail = email.trim().toLowerCase();

  // Validate unique email
  if (users.find(u => u.email === cleanedEmail)) {
    return { success: false, error: "An account with this email already exists." };
  }

  const newUser: StoredUser = {
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    username: username.trim(),
    email: cleanedEmail,
    passwordHash: btoa(psw) // Simple base64 encoding to look authentic in localStorage
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  // Auto-set current session
  const sessionUser: User = { id: newUser.id, username: newUser.username, email: newUser.email };
  setCurrentUser(sessionUser);

  return { success: true, user: sessionUser };
}

export function loginUser(email: string, psw: string): { success: boolean; error?: string; user?: User } {
  const users = getStoredUsers();
  const cleanedEmail = email.trim().toLowerCase();
  const foundUser = users.find(u => u.email === cleanedEmail);

  if (!foundUser || foundUser.passwordHash !== btoa(psw)) {
    return { success: false, error: "Invalid email or password. Please try again or sign up!" };
  }

  const sessionUser: User = { id: foundUser.id, username: foundUser.username, email: foundUser.email };
  setCurrentUser(sessionUser);

  return { success: true, user: sessionUser };
}

// Seed helper: If there are no users, we can seed one test user so people can login instantly!
export function seedTestUserIfNeeded() {
  const users = getStoredUsers();
  if (users.length === 0) {
    // Seed creator/founder test account
    const testUser: StoredUser = {
      id: "user_spark_creative",
      username: "Spark Creative",
      email: "hello@spark.com",
      passwordHash: btoa("creative123")
    };
    users.push(testUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    // Seed some initial inspiring template ideas so the My Ideas tray is not empty!
    const testIdeas: Idea[] = [
      {
        id: "idea_template_1",
        userId: "user_spark_creative",
        text: "A floating ambient sound generator companion app for writers that listens to the tempo of their key taps on the keyboard and matches the music beats to help maintain deep flow state.",
        title: "KeyNote Flow Music",
        createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(), // 2 days ago
        status: "draft",
        messages: []
      },
      {
        id: "idea_template_2",
        userId: "user_spark_creative",
        text: "A cozy neighborhood subscription delivery box containing heirloom plant seeds, fertile soil discs, and beautiful hand-drawn care journals designed to help beginners start micro-balcony gardens.",
        title: "Balcony Bloom Box",
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
        status: "refined",
        messages: [
          { id: "m1", role: "user", text: "I want a balcony garden subscription box.", timestamp: new Date().toISOString() },
          { id: "m2", role: "model", text: "This Balcony Garden concept sounds deeply reassuring! Who is the primary gardener you foresee loving this first?", timestamp: new Date().toISOString() },
          { id: "m3", role: "user", text: "Mainly urban dwellers with absolute zero experience and tiny balconies, who want some nature but feel intimidated.", timestamp: new Date().toISOString() }
        ],
        roadmap: {
          summary: "Balcony Bloom Box targets urban balcony dwellers with a delightful, intimidation-free gardening kit. By pairing heirloom seeds with soil discs and hand-drawn care journals, it transforms tiny outdoor spots into flourishing personal sanctuaries while removing common gardening anxiety.",
          milestones: [
            {
              title: "Milestone 1: Validate & Curate",
              timeframe: "Week 1–2",
              tasks: [
                "Interview 10 apartment renters about Balcony Gardening hurdles",
                "Source 3 easy-to-grow organic seed varieties (e.g., micro-tomatoes, mint, pansies)",
                "Create a simple pre-launch Landing Page outlining the box content & concept"
              ]
            },
            {
              title: "Milestone 2: Construct prototype boxes",
              timeframe: "Week 3–5",
              tasks: [
                "Hand-sketch the initial 8-page balconeering care journal",
                "Assemble 15 initial prototype boxes containing seed batches and peat pellets",
                "Offer prototype units to local beta testers in exchange for photo reviews"
              ]
            },
            {
              title: "Milestone 3: Launch Pre-Orders",
              timeframe: "Week 6–8",
              tasks: [
                "Film a 60-second cozy backyard style demo video of box unboxing",
                "Set a micro-targeted social post focused on city plant groups",
                "Kickoff the subscription campaign with a target of 50 active monthly members"
              ]
            }
          ]
        }
      }
    ];
    localStorage.setItem(IDEAS_KEY, JSON.stringify(testIdeas));
  }
}

// 2. Ideas Retrieval & Mutations
export function getIdeasForUser(userId: string): Idea[] {
  const data = localStorage.getItem(IDEAS_KEY);
  if (!data) return [];
  const allIdeas: Idea[] = JSON.parse(data);
  return allIdeas.filter(idea => idea.userId === userId);
}

export function saveIdea(userId: string, text: string): Idea {
  const data = localStorage.getItem(IDEAS_KEY);
  const allIdeas: Idea[] = data ? JSON.parse(data) : [];

  // Generate a friendly, clean, creative title from the first 4-5 words
  const words = text.trim().split(/\s+/);
  let title = words.slice(0, 4).join(" ");
  if (words.length > 4) title += "...";
  if (!title) title = "Spontaneous Spark";

  const newIdea: Idea = {
    id: `idea_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    text: text.trim(),
    title,
    createdAt: new Date().toISOString(),
    status: "draft",
    messages: []
  };

  allIdeas.unshift(newIdea);
  localStorage.setItem(IDEAS_KEY, JSON.stringify(allIdeas));
  return newIdea;
}

export function getIdeaById(ideaId: string): Idea | null {
  const data = localStorage.getItem(IDEAS_KEY);
  if (!data) return null;
  const allIdeas: Idea[] = JSON.parse(data);
  return allIdeas.find(idea => idea.id === ideaId) || null;
}

export function updateIdea(updatedIdea: Idea) {
  const data = localStorage.getItem(IDEAS_KEY);
  const allIdeas: Idea[] = data ? JSON.parse(data) : [];
  const index = allIdeas.findIndex(i => i.id === updatedIdea.id);
  if (index !== -1) {
    allIdeas[index] = updatedIdea;
    localStorage.setItem(IDEAS_KEY, JSON.stringify(allIdeas));
  }
}

export function deleteIdea(ideaId: string, userId: string) {
  const data = localStorage.getItem(IDEAS_KEY);
  if (!data) return;
  const allIdeas: Idea[] = JSON.parse(data);
  const filtered = allIdeas.filter(idea => !(idea.id === ideaId && idea.userId === userId));
  localStorage.setItem(IDEAS_KEY, JSON.stringify(filtered));
}
