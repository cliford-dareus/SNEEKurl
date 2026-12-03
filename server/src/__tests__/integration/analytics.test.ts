import { StatusCodes } from 'http-status-codes';
import { getLinkAnalytics } from '../../controllers/analytics';
import Click from '../../models/clicks';
import Short from '../../models/short';
import { createMockReq, createMockRes } from '../helpers/mockRes';

describe('Link analytics controller', () => {
  it('uses clicks within the requested period', async () => {
    const short = await Short.create({
      longUrl: 'https://example.com/analytics',
      short: 'analytics1',
      guest: 'guest-analytics-1',
    });
    const recentDate = new Date();
    const clickMetadata = {
      country: 'US',
      isMobile: true,
      referrerDomain: 'example.com',
      browser: 'Test Browser',
      os: 'Test OS',
    };

    await Click.create({ link: short._id, date: recentDate, metadata: clickMetadata });
    await Click.create({
      link: short._id,
      date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      metadata: clickMetadata,
    });

    const req = createMockReq({
      params: { short: short.short },
      query: { period: '7d' },
      userType: 'guest',
      guest: { client_id: short.guest },
    });
    const res = createMockRes();

    await getLinkAnalytics(req as any, res as any);

    expect(res.statusCode).toBe(StatusCodes.OK);
    expect(res.body.analytics.period.clicks).toBe(1);
    expect(res.body.analytics.deviceBreakdown[0].value).toBe(1);
    expect(res.body.analytics.countryBreakdown).toEqual([
      expect.objectContaining({ country: 'US', clicks: 1 }),
    ]);
    expect(res.body.analytics.recentClicks).toHaveLength(1);
  });
});