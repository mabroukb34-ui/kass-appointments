import { pgTable, uuid, varchar, text, timestamp, date, time, pgEnum } from "drizzle-orm/pg-core";

export const agences = pgTable("agences", {
  id: uuid("id").primaryKey().defaultRandom(),
  nom: varchar("nom", { length: 255 }).notNull(),
  telephone: varchar("telephone", { length: 50 }),
  whatsapp: varchar("whatsapp", { length: 50 }),
  email: varchar("email", { length: 255 }),
  adresse: text("adresse"),
  logo: text("logo"),
});

export const clients = pgTable("clients", {
  id: uuid("id").primaryKey().defaultRandom(),
  nom: varchar("nom", { length: 255 }).notNull(),
  telephone: varchar("telephone", { length: 50 }),
  langue: varchar("langue", { length: 10 }).default("fr"),
  dateCreation: timestamp("date_creation").defaultNow(),
});

export const statutEnum = pgEnum("statut", ["en_attente", "confirme", "annule"]);

export const rendezVous = pgTable("rendez_vous", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientId: uuid("client_id").references(() => clients.id),
  date: date("date").notNull(),
  heure: time("heure").notNull(),
  statut: statutEnum("statut").default("en_attente"),
});

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  clientId: uuid("client_id").references(() => clients.id),
  question: text("question").notNull(),
  reponse: text("reponse").notNull(),
  dateMessage: timestamp("date_message").defaultNow(),
});

export type Agence = typeof agences.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type RendezVous = typeof rendezVous.$inferSelect;
export type Message = typeof messages.$inferSelect;
