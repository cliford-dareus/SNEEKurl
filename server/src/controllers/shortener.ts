import { Request, Response } from "express";
import geoip from "geoip-lite";
import { StatusCodes } from "http-status-codes";
import bcrypt from "bcrypt";

import Short from "../models/short";
import User from "../models/user";
import Page from "../models/page";
import Click from "../models/clicks";
import stripe from "../config/stripe";

const create = async (req: any, res: Response) => {
    try {
        const { longUrl, backhalf, password } = req.body;

        if (!longUrl) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                message: "Enter a long URL"
            });
        }

        let short;

        if (req.userType === "authenticated") {
            const user = req.user;
            const isUrlExist = await Short.findOne({ longUrl, user: user._id });

            if (isUrlExist) {
                return res.status(StatusCodes.BAD_REQUEST).json({
                    short: isUrlExist,
                    message: "URL already exists"
                });
            }

            const createData: any = { longUrl, user: user._id };
            if (backhalf) createData.short = backhalf;
            if (password) createData.password = password;

            short = await Short.create(createData);

            return res.status(StatusCodes.OK).json({
                short,
                limits: req.linkLimits || null
            });

        } else if (req.userType === "guest") {
            const guest = req.guest;

            const guestUrls = await Short.countDocuments({ guest: guest.client_id });
            if (guestUrls >= 5) {
                return res.status(StatusCodes.PAYMENT_REQUIRED).json({
                    message: "Guest limit reached. Please sign up for more links.",
                    current: guestUrls,
                    limit: 5,
                    upgradeRequired: true
                });
            }

            const createData: any = {
                longUrl,
                expired_in: new Date(Date.now() + 30 * 60 * 1000),
                guest: guest.client_id,
            };
            if (backhalf) createData.short = backhalf;
            if (password) createData.password = password;

            short = await Short.create(createData);

            return res.status(StatusCodes.OK).json({
                short,
                limits: {
                    current: guestUrls + 1,
                    limit: 5,
                    remaining: 4 - guestUrls
                }
            });
        }

        return res.status(StatusCodes.BAD_REQUEST).json({
            message: "Invalid user type"
        });

    } catch (error) {
        console.error("Link creation error:", error);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            message: "Internal Server Error"
        });
    }
};

const getUrl = async (req: any, res: Response) => {
    const short = req.params.short;
    const url = await Short.findOne({ short }).select("-password");

    if (!url) {
        return res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: "Link does not exist" });
    }

    res.status(StatusCodes.OK).json({ short: url, message: "Link found" });
};

const getUrls = async (req: any, res: Response) => {
    const { page, skip, sort, clicks, limit, search } = req.query;

    if (req.userType === "guest") {
        const guest = req.guest;
        const urls = await Short.find({ guest: guest.client_id }).select("-password");
        return res.status(StatusCodes.OK).json({ urls });
    }

    const user = await User.findOne({ _id: req.user._id });

    if (!user) {
        return res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: "Something went wrong ... " });
    }

    const clickOptions = {
        most_click: "desc",
        less_click: "asc",
    };
    // @ts-ignore
    const clickOption = clicks ? clickOptions[clicks] : "";

    try {
        if (search) {
            const regex_search = { $regex: search, $options: "i" };
            const urls = await Short.find({
                user: user._id,
                longUrl: regex_search,
            }).select("-password");
            return res.status(StatusCodes.OK).json({ urls });
        }

        const urls = await Short.find({ user: user._id })
            .select("-password")
            .limit(Number(limit) || 50)
            .sort({
                createdAt: sort || -1,
                totalClicks: clickOption || -1,
            })
            .exec();

        res.status(StatusCodes.OK).json({ urls });
    } catch (error) {
        res.status(StatusCodes.BAD_REQUEST)
            .json({ message: "Something went wrong!" });
    }
};

const editUrl = async (req: Request, res: Response) => {
    const { id, longUrl, short: newShort, isShareable, password } = req.body;

    const url = await Short.findById(id);
    if (!url) {
        return res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: "Link does not exist" });
    }

    const update: any = { $set: {} };
    if (longUrl !== undefined) update.$set.longUrl = longUrl;
    if (newShort !== undefined) update.$set.short = newShort;
    if (isShareable !== undefined) update.$set.isShareable = isShareable;

    if (password === null || password === "") {
        update.$unset = { password: "" };
    } else if (password) {
        const salt = await bcrypt.genSalt(10);
        update.$set.password = await bcrypt.hash(password, salt);
    }

    try {
        await Short.findByIdAndUpdate(id, update);
        const message = password ? "Link updated" : "Link updated";
        res.status(StatusCodes.OK).json({ message });
    } catch (err) {
        res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: "Link could not be updated" });
    }
};

const visitUrl = async (req: Request, res: Response) => {
    const shortUrl = req.params.short;
    const providedPassword = req.query.password as string | undefined;

    const url = await Short.findOne({ short: shortUrl });

    if (!url) {
        return res.sendStatus(StatusCodes.BAD_REQUEST);
    }

    // Check password if set
    if (url.password) {
        if (!providedPassword) {
            return res.status(StatusCodes.FORBIDDEN).send("Link is protected by password");
        }
        const isCorrect = await bcrypt.compare(providedPassword, url.password);
        if (!isCorrect) {
            return res.status(StatusCodes.FORBIDDEN).send("Incorrect password");
        }
    }

    // Metadata collection for Click record only
    const userAgent = req.headers["user-agent"] || "";
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);

    const ipAddress = (req.headers["x-forwarded-for"] as string)?.split(',')[0]?.trim() ||
                     req.headers["x-real-ip"] as string ||
                     req.socket.remoteAddress ||
                     req.connection.remoteAddress ||
                     "unknown";

    const geo = geoip.lookup(ipAddress);

    let referrer = req.headers.referer || "";
    let referrerDomain = "Direct";
    if (referrer) {
        try {
            const parsed = new URL(referrer);
            referrerDomain = parsed.hostname;
        } catch {
            referrerDomain = "Unknown";
        }
    }

    const clickMetadata = {
        country: geo?.country || "Unknown",
        isMobile,
        referrerDomain,
        browser: extractBrowser(userAgent),
        os: extractOS(userAgent),
    };

    try {
        await Promise.all([
            Short.updateOne(
                { _id: url._id },
                {
                    $inc: { totalClicks: 1 },
                    $set: { lastClick: new Date() }
                }
            ),
            Click.create({
                user: url.user,
                guest: url.guest,
                link: url._id,
                date: new Date(),
                metadata: clickMetadata
            })
        ]);

        return res.redirect(url.longUrl);
    } catch (error) {
        console.error("Visit tracking error:", error);
        return res.redirect(url.longUrl);
    }
};

const deleteUrl = async (req: any, res: Response) => {
    const user = req.user;
    const { short } = req.params;

    const url = await Short.findOne({ short });
    if (!url) {
        return res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: "Link does not exist" });
    }

    const isUser = await User.findOne({ _id: user?._id });
    if (!isUser) {
        return res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: "User does not exist" });
    }

    if (url.user?.toString() !== isUser._id.toString()) {
        return res
            .status(StatusCodes.FORBIDDEN)
            .json({ message: "You don't have permission to delete this link" });
    }

    try {
        const deletedShort = await Short.findOneAndDelete({ short });

        if (!deletedShort) {
            return res
                .status(StatusCodes.BAD_REQUEST)
                .json({ message: "Link could not be deleted" });
        }

        await Page.updateMany(
            { user: isUser._id },
            { $pull: { links: { short: deletedShort._id } } }
        );

        await Click.deleteMany({ link: deletedShort._id });

        res.status(StatusCodes.OK).json({ message: "Short deleted!" });
    } catch (err) {
        console.error("Delete URL error:", err);
        res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: "Something went wrong!" });
    }
};

const getClicks = async (req: any, res: Response) => {
    const user = req.user;

    try {
        const clicks = await Click.find({ user: user._id });
        return res.status(StatusCodes.OK).json({ clicks });
    } catch (err) {
        res
            .status(StatusCodes.BAD_REQUEST)
            .json({ message: "Something went wrong!" });
    }
};

const getUserLimits = async (req: any, res: Response) => {
    try {
        const user = req.user;

        if (!user) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                message: "User not authenticated"
            });
        }

        const linkCount = await Short.countDocuments({ user: user._id });

        let maxLinks = user.max_link || 5;
        let planName = "Free";
        let subscriptionStatus = "inactive";

        if (user.stripe_account_id) {
            try {
                const subscriptions = await stripe.subscriptions.list({
                    customer: user.stripe_account_id,
                    status: "active",
                    limit: 1,
                });

                if (subscriptions.data.length > 0) {
                    const subscription = subscriptions.data[0];
                    subscriptionStatus = subscription.status;

                    const priceAmount = subscription.items.data[0]?.price?.unit_amount || 0;
                    const priceInDollars = priceAmount / 100;

                    if (priceInDollars === 10) {
                        maxLinks = 100;
                        planName = "Pro";
                    } else if (priceInDollars === 20) {
                        maxLinks = 1000;
                        planName = "Premium";
                    }

                    if (user.max_link !== maxLinks) {
                        await User.findByIdAndUpdate(user._id, { max_link: maxLinks });
                    }
                }
            } catch (stripeError) {
                console.error("Stripe error in getUserLimits:", stripeError);
            }
        }

        res.status(StatusCodes.OK).json({
            limits: {
                links: {
                    current: linkCount,
                    limit: maxLinks,
                    remaining: Math.max(0, maxLinks - linkCount)
                }
            },
            plan: {
                name: planName,
                subscriptionStatus
            }
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            message: "Failed to get user limits"
        });
    }
};

export { create, getUrls, editUrl, visitUrl, getUrl, deleteUrl, getClicks, getUserLimits };

const extractBrowser = (userAgent: string): string => {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    if (userAgent.includes('Opera')) return 'Opera';
    return 'Other';
};

const extractOS = (userAgent: string): string => {
    if (userAgent.includes('Windows')) return 'Windows';
    if (userAgent.includes('Mac OS')) return 'macOS';
    if (userAgent.includes('Linux')) return 'Linux';
    if (userAgent.includes('Android')) return 'Android';
    if (userAgent.includes('iOS')) return 'iOS';
    return 'Other';
};
