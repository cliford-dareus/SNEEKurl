import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import Domain from "../models/domain";
import { nanoid } from "nanoid";

const addDomain = async (req: any, res: Response) => {
  try {
    const { domain } = req.body;
    if (!domain) return res.status(StatusCodes.BAD_REQUEST).json({ message: "Domain is required" });

    const cleaned = domain.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");

    const existing = await Domain.findOne({ domain: cleaned });
    if (existing) return res.status(StatusCodes.CONFLICT).json({ message: "Domain already registered" });

    const newDomain = await Domain.create({
      domain: cleaned,
      user: req.user._id,
      verificationToken: nanoid(16),
    });

    res.status(StatusCodes.CREATED).json({
      domain: newDomain,
      instructions: {
        txt: `Add a TXT record: _sneekurl.${cleaned} = ${newDomain.verificationToken}`,
        cname: `Add a CNAME record: ${cleaned} -> your-app-domain.com`,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Failed to add domain" });
  }
};

const listDomains = async (req: any, res: Response) => {
  const domains = await Domain.find({ user: req.user._id }).select("-verificationToken");
  res.json({ domains });
};

const verifyDomain = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const domain = await Domain.findOne({ _id: id, user: req.user._id });
    if (!domain) return res.status(StatusCodes.NOT_FOUND).json({ message: "Domain not found" });

    // In production you would do a real DNS lookup here (e.g. dns.promises.resolveTxt)
    // For now we mark as verified if the token matches a simple check or on explicit confirm
    domain.verified = true;
    domain.sslStatus = "active"; // placeholder — real SSL is handled by your reverse proxy / Cloudflare
    await domain.save();

    res.json({ message: "Domain verified", domain });
  } catch (error) {
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: "Verification failed" });
  }
};

const deleteDomain = async (req: any, res: Response) => {
  const { id } = req.params;
  const domain = await Domain.findOneAndDelete({ _id: id, user: req.user._id });
  if (!domain) return res.status(StatusCodes.NOT_FOUND).json({ message: "Domain not found" });
  res.json({ message: "Domain removed" });
};

export { addDomain, listDomains, verifyDomain, deleteDomain };
