import { Router, type IRouter } from "express";
import { db, schemesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";

const router: IRouter = Router();

router.get("/schemes", async (_req, res): Promise<void> => {
  const schemes = await db.select().from(schemesTable).where(eq(schemesTable.isActive, true)).orderBy(schemesTable.id);
  res.json(schemes);
});

router.post("/schemes", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  if (req.userRole !== "admin") {
    res.status(403).json({ error: "Admin only" });
    return;
  }
  const { name, nameHi, nameKn, description, descriptionHi, descriptionKn, eligibility, benefits, helplineNumber, website, applyLink, documentRequired, ministry, launchYear, imageUrl } = req.body;
  const [scheme] = await db.insert(schemesTable).values({
    name, nameHi: nameHi || null, nameKn: nameKn || null,
    description, descriptionHi: descriptionHi || null, descriptionKn: descriptionKn || null,
    eligibility, benefits, helplineNumber, website: website || null, applyLink: applyLink || null,
    documentRequired, ministry, launchYear: launchYear || null, imageUrl: imageUrl || null, isActive: true,
  }).returning();
  res.status(201).json(scheme);
});

router.get("/schemes/:id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  const [scheme] = await db.select().from(schemesTable).where(eq(schemesTable.id, id));
  if (!scheme) {
    res.status(404).json({ error: "Scheme not found" });
    return;
  }
  res.json(scheme);
});

router.patch("/schemes/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  if (req.userRole !== "admin") {
    res.status(403).json({ error: "Admin only" });
    return;
  }
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  const updates = req.body;
  const [updated] = await db.update(schemesTable).set(updates).where(eq(schemesTable.id, id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Scheme not found" });
    return;
  }
  res.json(updated);
});

router.delete("/schemes/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  if (req.userRole !== "admin") {
    res.status(403).json({ error: "Admin only" });
    return;
  }
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  await db.update(schemesTable).set({ isActive: false }).where(eq(schemesTable.id, id));
  res.sendStatus(204);
});

export default router;
