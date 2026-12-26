<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title><xsl:value-of select="rss/channel/title"/> (RSS feed)</title>
        <style>
          body { margin: 0; background: #1a1840; color: #ffffff; font-family: Poppins, "Helvetica Neue", Helvetica, Arial, sans-serif; line-height: 1.6; }
          .wrap { max-width: 820px; margin: 0 auto; padding: 48px 20px 64px; }
          .kicker { font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: #e2dcf8; margin: 0 0 12px; }
          h1 { font-size: 36px; line-height: 1.15; margin: 0 0 16px; }
          .lead { color: #e2dcf8; font-size: 18px; margin: 0 0 24px; }
          .box { background: #25225a; border: 1px solid rgba(226,220,248,.18); border-radius: 16px; padding: 24px; margin: 0 0 40px; }
          .box p { margin: 0 0 12px; }
          .feed-url { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
          code { background: #1a1840; border: 1px solid rgba(226,220,248,.3); border-radius: 8px; padding: 10px 14px; font-size: 15px; word-break: break-all; }
          button { background: #f3d73e; color: #1a1840; border: 0; border-radius: 999px; padding: 10px 22px; font: inherit; font-weight: 600; cursor: pointer; min-height: 44px; }
          a { color: #6ab4e8; }
          .item { border-top: 1px solid rgba(226,220,248,.18); padding: 20px 0; }
          .item h2 { font-size: 21px; line-height: 1.25; margin: 0 0 6px; }
          .item h2 a { color: #ffffff; text-decoration: none; }
          .item h2 a:hover { text-decoration: underline; }
          .meta { color: #e2dcf8; font-size: 14px; margin: 0 0 8px; }
          .item p { margin: 0; color: #e2dcf8; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <p class="kicker">Indie Game Academy</p>
          <h1>This is an RSS feed</h1>
          <p class="lead"><xsl:value-of select="rss/channel/description"/></p>
          <div class="box">
            <p><strong>How to subscribe:</strong> copy this feed address and paste it into your feed reader (Feedly, Inoreader, NetNewsWire, or any RSS app). New guides will show up there as we publish them. No account with us needed.</p>
            <div class="feed-url">
              <code id="feed-url">https://indiegameacademy.com/rss.xml</code>
              <button type="button" onclick="navigator.clipboard.writeText('https://indiegameacademy.com/rss.xml');this.textContent='Copied'">Copy feed URL</button>
            </div>
            <p style="margin-top:12px">Prefer email or the web? Read the blog at <a href="https://indiegameacademy.com/blog/">indiegameacademy.com/blog</a>.</p>
          </div>
          <h2 style="font-size:26px;margin:0 0 8px">Latest posts in this feed</h2>
          <xsl:for-each select="rss/channel/item">
            <article class="item">
              <h2><a href="{link}"><xsl:value-of select="title"/></a></h2>
              <p class="meta"><xsl:value-of select="pubDate"/> · <xsl:value-of select="category"/> · by <xsl:value-of select="dc:creator"/></p>
              <p><xsl:value-of select="description"/></p>
            </article>
          </xsl:for-each>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
