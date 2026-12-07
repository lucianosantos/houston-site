export function withGameEmbedStyles(html) {
  return html.includes('href="embed.css"') ? html : html.replace('</head>', '<link rel="stylesheet" href="embed.css"></head>')
}
