/**
 * TicketSync client layer for static HTML pages.
 * Auth + profiles + tickets + feedback → Supabase (Auth + Postgres)
 */
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Check your .env file.");
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

/** Comma-separated exact emails allowed to register/login as Admin or Faculty. */
const ADMIN_EMAIL_ALLOWLIST = String(import.meta.env.VITE_ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

function isStaffRole(role) {
  return role === "Admin" || role === "Faculty";
}

function isAllowedAdminEmail(email) {
  if (!email) return false;
  if (ADMIN_EMAIL_ALLOWLIST.length === 0) return false;
  return ADMIN_EMAIL_ALLOWLIST.includes(String(email).trim().toLowerCase());
}

function assertAdminRoleAllowed(email, role) {
  if (!isStaffRole(role)) return;
  if (isAllowedAdminEmail(email)) return;
  throw new Error(
    "This email is not authorized for Admin & Faculty. " +
      "Ask your institution to add it to VITE_ADMIN_EMAILS, or sign up as Student."
  );
}

/** Shape compatible with old Firebase user fields (uid / displayName). */
let currentAuthUser = null;

const toAppUser = (user) => {
  if (!user) return null;
  return {
    uid: user.id,
    id: user.id,
    email: user.email || "",
    displayName:
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "User",
    photoURL: user.user_metadata?.avatar_url || null,
  };
};

const syncCurrentUser = (user) => {
  currentAuthUser = toAppUser(user);
  return currentAuthUser;
};

supabase.auth.getSession().then(({ data }) => {
  syncCurrentUser(data.session?.user ?? null);
});
supabase.auth.onAuthStateChange((_event, session) => {
  syncCurrentUser(session?.user ?? null);
});

const auth = {
  get currentUser() {
    return currentAuthUser;
  },
};

const safeUUID = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const isUUID = (value) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || "")
  );

// ---------------------------------------------------------------------------
// Row ↔ app object mappers (HTML expects camelCase)
// ---------------------------------------------------------------------------
function rowToProfile(row) {
  if (!row) return null;
  return {
    uid: row.id,
    name: row.name || "",
    email: row.email || "",
    phone: row.phone || "",
    role: row.role || "Student",
    organization: row.organization || "",
    orgType: row.org_type || "",
    orgScale: row.org_scale || "",
    plan: row.plan || "",
    workspaceId: row.workspace_id || "",
    points: row.points ?? 0,
    feedbackCount: row.feedback_count ?? 0,
    status: row.status || "Active",
    createdAt: row.created_at || null,
  };
}

function profileToRow(profile) {
  return {
    id: profile.uid,
    name: profile.name || "",
    email: profile.email || "",
    phone: profile.phone || null,
    role: profile.role || "Student",
    organization: profile.organization || "",
    org_type: profile.orgType || "",
    org_scale: profile.orgScale || "",
    plan: profile.plan || "",
    workspace_id: profile.workspaceId || "",
    points: profile.points ?? 0,
    feedback_count: profile.feedbackCount ?? 0,
  };
}

function rowToTicket(row) {
  if (!row) return null;
  return {
    id: row.id,
    ticketId: row.ticket_id,
    userId: row.user_id,
    userName: row.user_name || "",
    userEmail: row.user_email || "",
    title: row.title,
    category: row.category || "",
    subcategory: row.subcategory || "",
    specificIssue: row.specific_issue || "",
    roomNo: row.room_no || "",
    description: row.description || "",
    status: row.status || "Open",
    priority: row.priority || "Medium",
    severity: row.severity,
    etaHours: row.eta_hours ?? 48,
    deadline: row.deadline,
    resolutionNotes: row.resolution_notes || "",
    feedbackSubmitted: Boolean(row.feedback_submitted),
    assignedTo: row.assigned_to || "",
    assignedToName: row.assigned_to_name || "",
    assignedToEmail: row.assigned_to_email || "",
    assignedToRole: row.assigned_to_role || "",
    assignedToInitials: row.assigned_to_initials || "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function buildFallbackProfile(user, defaults = {}) {
  const appUser = user.uid ? user : toAppUser(user);
  return {
    uid: appUser.uid,
    name: appUser.displayName || defaults.name || appUser.email?.split("@")[0] || "Google User",
    email: appUser.email || defaults.email || "",
    phone: defaults.phone || "",
    role: defaults.role || "Student",
    organization: defaults.organization || "",
    orgType: defaults.orgType || "",
    orgScale: defaults.orgScale || "",
    plan: defaults.plan || "",
    workspaceId: defaults.workspaceId || "",
    points: 0,
    feedbackCount: 0,
    createdAt: new Date().toISOString(),
  };
}

function getCategorySLA(category) {
  const slaMap = {
    Hostel: { priority: "High", etaHours: 48 },
    Mess: { priority: "Medium", etaHours: 24 },
    "Wi-Fi & IT": { priority: "High", etaHours: 24 },
    Repair: { priority: "Low", etaHours: 72 },
  };
  return slaMap[category] || { priority: "Low", etaHours: 48 };
}

function getPriorityETA(priority, fallbackHours = 48) {
  const etaMap = { High: 24, Medium: 48, Low: 72 };
  return etaMap[priority] || fallbackHours;
}

function generateWorkspaceId() {
  const year = new Date().getFullYear();
  const uniquePart = (Date.now() % 10000).toString().padStart(4, "0");
  const randomPart = Math.floor(100 + Math.random() * 900);
  return `TS-IND-${year}-${uniquePart}${randomPart}`;
}

/** Normalize Indian / E.164 phone numbers for Supabase Auth. */
function normalizePhone(phone) {
  const raw = String(phone || "").trim();
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+") && digits.length >= 11) return digits;
  const only = digits.replace(/\D/g, "");
  if (only.length === 10) return `+91${only}`;
  if (only.length === 12 && only.startsWith("91")) return `+${only}`;
  if (only.length >= 10) return `+${only}`;
  throw new Error("Enter a valid phone number (10-digit Indian mobile or +country code).");
}

async function fetchProfile(uid) {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
  if (error) throw error;
  return rowToProfile(data);
}

async function upsertProfile(profile) {
  const row = profileToRow(profile);
  const { data, error } = await supabase.from("profiles").upsert(row, { onConflict: "id" }).select().single();
  if (error) throw error;
  return rowToProfile(data);
}

async function getOrCreateProfile(user, defaults = {}) {
  const appUser = user.uid ? user : toAppUser(user);

  // Step 1: Load existing profile — never overwrite role from login tab hints
  try {
    const existing = await fetchProfile(appUser.uid);
    if (existing) {
      const patch = {};
      if (!existing.name && (defaults.name || appUser.displayName)) {
        patch.name = defaults.name || appUser.displayName;
      }
      if (appUser.email && appUser.email !== existing.email) {
        patch.email = appUser.email;
      }
      if (defaults.organization && !existing.organization) {
        patch.organization = defaults.organization;
      }
      if (defaults.workspaceId && !existing.workspaceId) {
        patch.workspaceId = defaults.workspaceId;
      }
      if (Object.keys(patch).length > 0) {
        return upsertProfile({ ...existing, ...patch });
      }
      return existing;
    }
  } catch (e) {
    console.warn("fetchProfile failed, will create:", e.message);
  }

  // Step 2: Create profile — Admin/Faculty only if email is allowlisted
  const role = defaults.role || "Student";
  assertAdminRoleAllowed(appUser.email || defaults.email || "", role);
  const profile = buildFallbackProfile(appUser, { ...defaults, role });
  return upsertProfile(profile);
}

window.TicketSyncDB = {
  auth,
  db: null,
  supabase,
  isAllowedAdminEmail,
  isStaffRole,
  assertAdminRoleAllowed,

  // 1. Sign Up (email/password)
  async signUp(email, password, fullName, role = "Student", orgName = "", orgType = "", orgScale = "", plan = "essentials", workspaceIdInput = "", phone = "") {
    assertAdminRoleAllowed(email, role);

    let workspaceId = workspaceIdInput;
    let organization = orgName;
    if (role === "Admin") {
      workspaceId = generateWorkspaceId();
    }

    // Step 1: Create Supabase auth user (metadata also feeds the DB trigger)
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName,
          name: fullName,
          phone: phone || null,
          phone_verified: Boolean(phone),
          role,
          organization: organization || "",
          org_type: orgType || "",
          org_scale: orgScale || "",
          plan: plan || "",
          workspace_id: workspaceId || "",
        },
      },
    });
    if (error) throw error;
    if (!data.user) throw new Error("Sign up failed. Please try again.");

    syncCurrentUser(data.user);

    // Step 2: Upsert profile when session exists (email confirm off / already confirmed)
    try {
      await upsertProfile({
        uid: data.user.id,
        name: fullName,
        email,
        phone: phone || "",
        role,
        organization: organization || "",
        orgType: orgType || "",
        orgScale: orgScale || "",
        plan: plan || "",
        workspaceId: workspaceId || "",
      });
    } catch (e) {
      console.warn("Profile upsert after signup deferred (trigger may have created it):", e.message);
    }

    return toAppUser(data.user);
  },

  // 1b. Send email OTP (creates user if new). Password is set after verify.
  async startSignupWithEmailOtp({
    email,
    password,
    fullName,
    role = "Student",
    orgName = "",
    orgType = "",
    orgScale = "",
    plan = "essentials",
    workspaceIdInput = "",
    phone = "",
  }) {
    let workspaceId = workspaceIdInput;
    let organization = orgName;
    if (role === "Admin") {
      workspaceId = generateWorkspaceId();
    }

    // Step 0a: Admin/Faculty must be on the email allowlist
    assertAdminRoleAllowed(email, role);

    // Step 0b: Enforce password rules before sending OTP
    const pwd = String(password || "");
    const passwordOk =
      pwd.length >= 8 &&
      /[A-Z]/.test(pwd) &&
      /[0-9]/.test(pwd) &&
      /[^A-Za-z0-9]/.test(pwd);
    if (!passwordOk) {
      throw new Error(
        "Password must have 8+ characters, one uppercase letter, one number, and one special character."
      );
    }

    const phoneNorm = phone ? normalizePhone(phone) : "";
    const meta = {
      full_name: fullName,
      name: fullName,
      phone: phoneNorm || null,
      role,
      organization: organization || "",
      org_type: orgType || "",
      org_scale: orgScale || "",
      plan: plan || "",
      workspace_id: workspaceId || "",
    };

    // Step 1: Clear any half-finished session
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }

    // Step 2: Send 6-digit email OTP (no Twilio / SMS)
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        data: meta,
      },
    });
    if (error) {
      const msg = (error.message || "").toLowerCase();
      if (msg.includes("rate limit")) {
        throw new Error(
          "Email rate limit exceeded. Wait ~30–60 minutes, or add custom SMTP in Supabase (Project Settings → Auth → SMTP)."
        );
      }
      throw error;
    }

    return {
      email: email.trim(),
      role,
      phone: phoneNorm,
      workspaceId,
      organization,
      orgType,
      orgScale,
      plan,
      skipOtp: false,
    };
  },

  // 1c. Verify email OTP, set password, save profile (phone stored as contact only)
  async completeSignupWithEmailOtp({
    email,
    token,
    password,
    fullName,
    role = "Student",
    orgName = "",
    orgType = "",
    orgScale = "",
    plan = "essentials",
    workspaceIdInput = "",
    phone = "",
  }) {
    const trimmedEmail = email.trim();
    const code = String(token || "").trim();

    if (!/^\d{4,8}$/.test(code)) {
      throw new Error("Enter the numeric OTP from your email (usually 6 digits).");
    }

    assertAdminRoleAllowed(trimmedEmail, role);

    // Step 1: Verify email OTP
    let verified = await supabase.auth.verifyOtp({
      email: trimmedEmail,
      token: code,
      type: "email",
    });
    if (verified.error) {
      verified = await supabase.auth.verifyOtp({
        email: trimmedEmail,
        token: code,
        type: "signup",
      });
    }
    if (verified.error) {
      const msg = (verified.error.message || "").toLowerCase();
      if (msg.includes("expired") || msg.includes("invalid")) {
        throw new Error("OTP expired or invalid. Tap Resend code and check your inbox (and spam).");
      }
      throw verified.error;
    }
    if (!verified.data.user) throw new Error("OTP verification failed. Please try again.");

    // Step 2: Set password so email/password login works later
    const phoneNorm = phone ? (String(phone).startsWith("+") ? phone : normalizePhone(phone)) : "";
    let workspaceId = workspaceIdInput;
    let organization = orgName;
    if (role === "Admin" && !workspaceId) {
      workspaceId = generateWorkspaceId();
    }

    const { data: updated, error: pwError } = await supabase.auth.updateUser({
      password,
      data: {
        full_name: fullName,
        name: fullName,
        role,
        phone: phoneNorm || null,
        phone_verified: false,
        organization: organization || "",
        org_type: orgType || "",
        org_scale: orgScale || "",
        plan: plan || "",
        workspace_id: workspaceId || "",
      },
    });
    if (pwError) throw pwError;

    const user = updated.user || verified.data.user;
    syncCurrentUser(user);

    // Step 3: Persist profile
    const profile = await upsertProfile({
      uid: user.id,
      name: fullName,
      email: trimmedEmail,
      phone: phoneNorm || "",
      role,
      organization: organization || "",
      orgType: orgType || "",
      orgScale: orgScale || "",
      plan: plan || "",
      workspaceId: workspaceId || "",
    });

    return { user: toAppUser(user), profile, role };
  },

  // Resend email OTP during signup
  async resendSignupEmailOtp(email) {
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true },
    });
    if (error) throw error;
    return email.trim();
  },

  // Legacy aliases — phone SMS path removed; all point to email OTP
  async startSignupWithPhoneOtp(args) {
    return this.startSignupWithEmailOtp(args);
  },
  async startEmailSignupThenPhoneOtp(args) {
    return this.startSignupWithEmailOtp(args);
  },
  async completeSignupWithPhoneOtp(args) {
    return this.completeSignupWithEmailOtp({
      ...args,
      email: args.email,
      phone: args.phone,
      token: args.token,
    });
  },
  async verifySignupPhoneOtp(phoneOrEmail, token) {
    if (String(phoneOrEmail || "").includes("@")) {
      return this.completeSignupWithEmailOtp({ email: phoneOrEmail, token, password: "", fullName: "" });
    }
    throw new Error("Signup now uses email OTP. Pass email to completeSignupWithEmailOtp.");
  },
  async sendSignupPhoneOtp(phoneOrEmail) {
    if (String(phoneOrEmail || "").includes("@")) {
      return this.resendSignupEmailOtp(phoneOrEmail);
    }
    throw new Error("Signup now uses email OTP. Use resendSignupEmailOtp(email).");
  },
  async resendSignupPhoneOtp(phoneOrEmail) {
    if (String(phoneOrEmail || "").includes("@")) {
      return this.resendSignupEmailOtp(phoneOrEmail);
    }
    throw new Error("Signup now uses email OTP. Use resendSignupEmailOtp(email).");
  },

  // 2. Sign In — do not promote role from portal tab hint
  async signIn(email, password, roleHint = "Student") {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      const msg = (error.message || "").toLowerCase();
      if (msg.includes("email not confirmed")) {
        throw new Error(
          "Email not confirmed. Open Supabase → Authentication → Users, select this user, and confirm the email — " +
            "or turn OFF “Confirm email” under Authentication → Providers → Email, then try again."
        );
      }
      if (msg.includes("invalid login")) {
        throw new Error(
          "Invalid email or password. If you signed up earlier with phone-first OTP, that account’s email may still be unconfirmed — confirm it in Supabase Auth → Users, or create a new account."
        );
      }
      throw error;
    }

    syncCurrentUser(data.user);

    // Load existing profile only — never invent Admin from the login tab
    const profile = await getOrCreateProfile(toAppUser(data.user), { role: "Student" });

    if (isStaffRole(roleHint)) {
      if (!isStaffRole(profile.role)) {
        throw new Error(
          "This email is registered as a Student. Switch to the Student Portal to sign in."
        );
      }
      if (!isAllowedAdminEmail(email)) {
        throw new Error(
          "This email is not on the Admin & Faculty allowlist (VITE_ADMIN_EMAILS)."
        );
      }
    }

    return profile;
  },

  // 2b. Sign In with Google
  async signInWithGoogle() {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      throw new Error("You appear to be offline. Please reconnect and try Google sign-in again.");
    }

    const redirectTo = `${window.location.origin}/login.html`;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        skipBrowserRedirect: true,
      },
    });
    if (error) throw error;
    if (!data?.url) throw new Error("Could not start Google sign-in. Check Supabase Google provider settings.");

    window.location.assign(data.url);
    return null;
  },

  async handleGoogleRedirect() {
    const url = new URL(window.location.href);
    if (url.searchParams.has("code")) {
      const { error } = await supabase.auth.exchangeCodeForSession(window.location.href);
      if (error) throw error;
      window.history.replaceState({}, document.title, url.pathname);
    }

    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session?.user) return null;

    syncCurrentUser(data.session.user);
    return getOrCreateProfile(toAppUser(data.session.user), { role: "Student" });
  },

  // 3. Sign Out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    currentAuthUser = null;
  },

  // 4. Auth State Listener
  onAuthStateChanged(callback) {
    const emit = async (user) => {
      syncCurrentUser(user);
      if (!user) {
        callback(null);
        return;
      }
      try {
        // Never invent Admin from the URL path — use Student only for brand-new stubs
        callback(await getOrCreateProfile(toAppUser(user), { role: "Student" }));
      } catch (e) {
        console.error("Profile load failed:", e);
        callback(buildFallbackProfile(toAppUser(user), { role: "Student" }));
      }
    };

    supabase.auth.getSession().then(({ data }) => emit(data.session?.user ?? null));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      emit(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  },

  // 4b. Update profile fields (settings page)
  async updateProfile(uid, fields) {
    const patch = {};
    if (fields.name !== undefined) patch.name = fields.name;
    if (fields.phone !== undefined) patch.phone = fields.phone;
    if (fields.organization !== undefined) patch.organization = fields.organization;
    if (fields.orgType !== undefined) patch.org_type = fields.orgType;
    if (fields.orgScale !== undefined) patch.org_scale = fields.orgScale;
    if (fields.plan !== undefined) patch.plan = fields.plan;
    if (fields.workspaceId !== undefined) patch.workspace_id = fields.workspaceId;
    if (fields.points !== undefined) patch.points = fields.points;
    if (fields.feedbackCount !== undefined) patch.feedback_count = fields.feedbackCount;

    const { data, error } = await supabase.from("profiles").update(patch).eq("id", uid).select().single();
    if (error) throw error;
    return rowToProfile(data);
  },

  async getProfile(uid) {
    return fetchProfile(uid);
  },

  // 5. Create Ticket → Postgres
  async createTicket(title, category, subcategory, description, options = {}) {
    const user = currentAuthUser;
    if (!user) throw new Error("You must be logged in to raise a complaint.");

    // Step 1: Build ticket fields
    const sla = getCategorySLA(category);
    const priority = options.priority || sla.priority;
    const etaHours = getPriorityETA(priority, sla.etaHours);
    const randNum = Math.floor(10000 + Math.random() * 90000);
    const ticketId = `BMU-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}-${randNum}`;
    const deadlineDate = new Date();
    deadlineDate.setHours(deadlineDate.getHours() + etaHours);

    let profile = null;
    try {
      profile = await fetchProfile(user.uid);
    } catch {
      // optional
    }

    const row = {
      id: safeUUID(),
      ticket_id: ticketId,
      user_id: user.uid,
      user_name: profile?.name || user.displayName || user.email?.split("@")[0] || "Unknown",
      user_email: user.email || "",
      title,
      category,
      subcategory: subcategory || "",
      specific_issue: options.specificIssue || "",
      room_no: options.roomNo || "",
      description,
      status: "Open",
      priority,
      severity: typeof options.severity === "number" ? options.severity : null,
      eta_hours: etaHours,
      deadline: deadlineDate.toISOString(),
      resolution_notes: "",
      feedback_submitted: false,
    };

    if (options.assignedTo) {
      row.assigned_to = options.assignedTo;
      row.assigned_to_name = options.assignedToName || "";
      row.assigned_to_email = options.assignedToEmail || "";
      row.assigned_to_role = options.assignedToRole || "";
      row.assigned_to_initials = options.assignedToInitials || "";
    }

    // Step 2: Insert into Supabase
    const { data, error } = await supabase.from("tickets").insert(row).select().single();
    if (error) throw error;
    return rowToTicket(data);
  },

  // 5b. Fetch one ticket by uuid or human ticket_id
  async getTicket(idOrTicketId) {
    if (!idOrTicketId) return null;
    const cleanId = String(idOrTicketId).trim();

    // Strategy 1: Try fetching by UUID (id column)
    try {
      const { data, error } = await supabase.from("tickets").select("*").eq("id", cleanId).maybeSingle();
      if (!error && data) return rowToTicket(data);
    } catch (e) {}

    // Strategy 2: Try fetching by human ticket_id (ticket_id column)
    try {
      const { data, error } = await supabase.from("tickets").select("*").eq("ticket_id", cleanId).maybeSingle();
      if (!error && data) return rowToTicket(data);
    } catch (e) {}

    // Strategy 3: Try combined query as fallback
    try {
      const { data, error } = await supabase.from("tickets").select("*").or(`id.eq.${cleanId},ticket_id.eq.${cleanId}`).maybeSingle();
      if (!error && data) return rowToTicket(data);
    } catch (e) {}

    return null;
  },

  // 6. Read Tickets (initial fetch + realtime)
  subscribeToTickets(callback, userId = null, role = "User") {
    const targetUserId = userId || (currentAuthUser ? currentAuthUser.uid : null);
    let channel = null;

    const load = async () => {
      try {
        let q = supabase.from("tickets").select("*").order("created_at", { ascending: false });
        const seesAll = role === "Admin" || role === "Faculty";
        if (role === "Resolver" && targetUserId) {
          q = q.eq("assigned_to", targetUserId);
        } else if (!seesAll && targetUserId) {
          q = q.eq("user_id", targetUserId);
        }
        const { data, error } = await q;
        if (error) throw error;
        const allMapped = (data || []).map(rowToTicket);
        const filtered = allMapped.filter(t => !window.TicketSyncDB.isTicketCancelled(t));
        callback(filtered);
      } catch (e) {
        console.error("subscribeToTickets load failed:", e);
        callback([]);
      }
    };

    load();

    channel = supabase
      .channel(`tickets-${targetUserId || "all"}-${Date.now()}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "tickets" }, () => load())
      .subscribe();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  },

  // 6b. Subscribe to a single ticket (ticket-detail page)
  subscribeToTicket(idOrTicketId, callback) {
    let channel = null;
    let resolvedId = null;

    const load = async () => {
      try {
        const ticket = await window.TicketSyncDB.getTicket(idOrTicketId);
        if (!ticket) {
          callback(null);
          return;
        }
        resolvedId = ticket.id;
        callback(ticket);
      } catch (e) {
        console.error("subscribeToTicket failed:", e);
        callback(null);
      }
    };

    load().then(() => {
      if (!resolvedId) return;
      channel = supabase
        .channel(`ticket-${resolvedId}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "tickets", filter: `id=eq.${resolvedId}` },
          () => load()
        )
        .subscribe();
    });

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  },

  // 7. Update Ticket Status
  async updateTicketStatus(id, status, resolutionNotes = "", additionalFields = {}) {
    const looksLikeUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
    const patch = { status, resolution_notes: resolutionNotes || "" };
    if (Object.prototype.hasOwnProperty.call(additionalFields, "assignedTo")) {
      patch.assigned_to = additionalFields.assignedTo || null;
    }
    if (Object.prototype.hasOwnProperty.call(additionalFields, "assignedToName")) {
      patch.assigned_to_name = additionalFields.assignedToName || "";
    }
    if (Object.prototype.hasOwnProperty.call(additionalFields, "assignedToEmail")) {
      patch.assigned_to_email = additionalFields.assignedToEmail || "";
    }
    if (Object.prototype.hasOwnProperty.call(additionalFields, "assignedToRole")) {
      patch.assigned_to_role = additionalFields.assignedToRole || "";
    }
    if (Object.prototype.hasOwnProperty.call(additionalFields, "assignedToInitials")) {
      patch.assigned_to_initials = additionalFields.assignedToInitials || "";
    }

    // Step 1: Update by uuid first, then by human ticket_id
    let result = looksLikeUuid
      ? await supabase.from("tickets").update(patch).eq("id", id).select().maybeSingle()
      : await supabase.from("tickets").update(patch).eq("ticket_id", id).select().maybeSingle();

    if (result.error) throw result.error;
    if (!result.data) {
      result = looksLikeUuid
        ? await supabase.from("tickets").update(patch).eq("ticket_id", id).select().maybeSingle()
        : await supabase.from("tickets").update(patch).eq("id", id).select().maybeSingle();
      if (result.error) throw result.error;
      if (!result.data) throw new Error("Ticket not found.");
    }

    if (typeof window !== "undefined") {
      const ticket = rowToTicket(result.data);
      window.dispatchEvent(
        new CustomEvent("ticket-updated", {
          detail: { ...ticket, id, status, resolutionNotes, updatedAt: result.data.updated_at },
        })
      );
    }
    return rowToTicket(result.data);
  },

  async getResolvers() {
    const user = currentAuthUser;
    if (!user) return [];

    let callerProfile = null;
    try {
      callerProfile = await fetchProfile(user.uid);
    } catch {
      // Resolver lookup still works without workspace scoping.
    }

    let q = supabase
      .from("profiles")
      .select("id,name,email,role,workspace_id,organization")
      .eq("role", "Resolver")
      .eq("status", "Active")
      .order("name", { ascending: true });

    if (callerProfile?.workspaceId) {
      q = q.eq("workspace_id", callerProfile.workspaceId);
    }

    const { data, error } = await q;
    if (error) throw error;
    return (data || []).map((resolver) => {
      const name = resolver.name || resolver.email || "Resolver";
      return {
        uid: resolver.id,
        id: resolver.id,
        name,
        email: resolver.email || "",
        role: resolver.role || "Resolver",
        organization: resolver.organization || "",
        workspaceId: resolver.workspace_id || "",
        initials: name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .substring(0, 2)
          .toUpperCase(),
      };
    });
  },

  async assignTicket(ticketId, resolverUid, resolverName, resolverEmail, resolverRole = "Resolver", resolverInitials = "") {
    if (!resolverUid) {
      return this.updateTicketStatus(ticketId, "Open", "", {
        assignedTo: "",
        assignedToName: "",
        assignedToEmail: "",
        assignedToRole: "",
        assignedToInitials: "",
      });
    }

    return this.updateTicketStatus(ticketId, "Open", "", {
      assignedTo: resolverUid,
      assignedToName: resolverName,
      assignedToEmail: resolverEmail,
      assignedToRole: resolverRole,
      assignedToInitials:
        resolverInitials ||
        (resolverName || resolverEmail || "Resolver")
          .split(" ")
          .map((part) => part[0])
          .join("")
          .substring(0, 2)
          .toUpperCase(),
    });
  },

  // 8. Submit feedback
  async submitFeedback({ ticketId, ticketDocId, rating, comment, tags = [], xpEarned = 0 }) {
    const user = currentAuthUser;
    if (!user) throw new Error("You must be logged in to submit feedback.");

    // Step 1: Resolve ticket uuid
    let ticketUuid = ticketDocId;
    if (!ticketUuid && ticketId) {
      const t = await window.TicketSyncDB.getTicket(ticketId);
      ticketUuid = t?.id;
    }
    if (!ticketUuid) throw new Error("Ticket not found for feedback.");

    // Step 2: Insert feedback row
    const { error: fbError } = await supabase.from("feedback").insert({
      ticket_id: ticketUuid,
      user_id: user.uid,
      rating,
      comment: comment || (tags || []).join(", "),
    });
    if (fbError) throw fbError;

    // Step 3: Mark ticket + bump profile counters
    await supabase.from("tickets").update({ feedback_submitted: true }).eq("id", ticketUuid);

    const profile = await fetchProfile(user.uid);
    if (profile) {
      await supabase
        .from("profiles")
        .update({
          points: (profile.points || 0) + (xpEarned || 0),
          feedback_count: (profile.feedbackCount || 0) + 1,
        })
        .eq("id", user.uid);
    }

    return true;
  },

  async getTicketFeedback(ticketIdOrUuid) {
    if (!ticketIdOrUuid) return null;
    let ticketUuid = ticketIdOrUuid;
    if (!isUUID(ticketUuid)) {
      const ticket = await this.getTicket(ticketIdOrUuid);
      ticketUuid = ticket?.id;
    }
    if (!ticketUuid) return null;

    const { data, error } = await supabase
      .from("feedback")
      .select("rating, comment, created_at")
      .eq("ticket_id", ticketUuid)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data
      ? {
          rating: data.rating,
          comment: data.comment || "",
          createdAt: data.created_at,
        }
      : null;
  },

  // 9. Notifications list (stored rows + can be empty until you seed them)
  async getNotifications(uid) {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data || []).map((n) => ({
      id: n.id,
      userId: n.user_id,
      title: n.title,
      body: n.body,
      ticketId: n.ticket_id,
      isRead: n.is_read,
      createdAt: n.created_at,
    }));
  },
  async markAllNotificationsRead(uid) {
    if (!uid) return;
    try {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", uid);
    } catch (e) {
      console.warn("Could not mark notifications read in DB:", e);
    }
  },
  async markNotificationRead(id) {
    if (!id) return;
    try {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", id);
    } catch (e) {
      console.warn("Could not mark notification read in DB:", e);
    }
  },
  isTicketCancelled(ticket) {
    if (!ticket) return true;
    if (ticket.status === "Cancelled") return true;
    if (ticket.resolutionNotes && ticket.resolutionNotes.includes("Cancelled by student")) return true;
    if (ticket.resolutionNotes && ticket.resolutionNotes.includes("Cancelled by user")) return true;
    try {
      const stored = JSON.parse(localStorage.getItem("ticketsync_cancelled_tickets") || "[]");
      if (stored.includes(ticket.id) || stored.includes(ticket.ticketId)) return true;
    } catch (e) {}
    return false;
  },
  async cancelTicket(idOrTicketId, secondId = null) {
    if (!idOrTicketId && !secondId) return false;

    // Save cancellation in localStorage immediately for local persistence across refreshes
    try {
      const stored = JSON.parse(localStorage.getItem("ticketsync_cancelled_tickets") || "[]");
      [idOrTicketId, secondId].filter(Boolean).forEach(id => {
        if (!stored.includes(id)) stored.push(id);
      });
      localStorage.setItem("ticketsync_cancelled_tickets", JSON.stringify(stored));
    } catch (e) {
      console.warn("Could not save cancellation to localStorage:", e);
    }

    const idsToTry = [idOrTicketId, secondId].filter(Boolean);

    for (const targetId of idsToTry) {
      const looksLikeUuid = isUUID(targetId);

      // Strategy 1: Update status to "Cancelled"
      let updateRes = await supabase
        .from("tickets")
        .update({ status: "Cancelled", resolution_notes: "Cancelled by student" })
        .eq(looksLikeUuid ? "id" : "ticket_id", targetId)
        .select();

      if (updateRes.error || !updateRes.data || updateRes.data.length === 0) {
        updateRes = await supabase
          .from("tickets")
          .update({ status: "Cancelled", resolution_notes: "Cancelled by student" })
          .eq(looksLikeUuid ? "ticket_id" : "id", targetId)
          .select();
      }

      // Strategy 2: Fallback to "Resolved" with "Cancelled by student" resolution notes if Cancelled enum blocked
      if (updateRes.error || !updateRes.data || updateRes.data.length === 0) {
        let fallbackRes = await supabase
          .from("tickets")
          .update({ status: "Resolved", resolution_notes: "Cancelled by student" })
          .eq(looksLikeUuid ? "id" : "ticket_id", targetId)
          .select();

        if (fallbackRes.error || !fallbackRes.data || fallbackRes.data.length === 0) {
          await supabase
            .from("tickets")
            .update({ status: "Resolved", resolution_notes: "Cancelled by student" })
            .eq(looksLikeUuid ? "ticket_id" : "id", targetId);
        }
      }

      // Strategy 3: Delete ticket row from DB
      try {
        let deleteRes = await supabase
          .from("tickets")
          .delete()
          .eq(looksLikeUuid ? "id" : "ticket_id", targetId)
          .select();

        if (deleteRes.error || !deleteRes.data || deleteRes.data.length === 0) {
          await supabase
            .from("tickets")
            .delete()
            .eq(looksLikeUuid ? "ticket_id" : "id", targetId);
        }
      } catch (e) {
        console.warn("Delete ticket row error:", e);
      }
    }

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("ticket-updated", {
          detail: { id: idOrTicketId, status: "Cancelled" },
        })
      );
    }

    return true;
  },
  async withdrawTicket(idOrTicketId, secondId = null) {
    return this.cancelTicket(idOrTicketId, secondId);
  },
};
