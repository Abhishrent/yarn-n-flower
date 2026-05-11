const fs = require('fs');

function parseFont(filePath, text) {
  const content = fs.readFileSync(filePath, 'utf8');
  let finalPath = '';
  let currentX = 0;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const unicode = char === ' ' ? ' ' : char;
    
    const regex = new RegExp(`<glyph[^>]*unicode="${unicode}"[^>]*>`);
    const match = content.match(regex);
    if (!match) {
      console.log(`Could not find glyph for: ${char}`);
      continue;
    }
    
    const glyphTag = match[0];
    
    let advX = 500;
    const advXMatch = glyphTag.match(/horiz-adv-x="([^"]+)"/);
    if (advXMatch) {
      advX = parseFloat(advXMatch[1]);
    } else {
      const fontAdvXMatch = content.match(/<font[^>]*horiz-adv-x="([^"]+)"/);
      if (fontAdvXMatch) advX = parseFloat(fontAdvXMatch[1]);
    }
    
    const dMatch = glyphTag.match(/d="([^"]+)"/);
    if (dMatch && dMatch[1]) {
      const d = dMatch[1];
      
      let modifiedD = d.replace(/([A-Z])([^A-Z]*)/gi, (match, command, argsStr) => {
        if (!argsStr.trim()) return command;
        const args = argsStr.trim().split(/\s+|,/).filter(Boolean).map(parseFloat);
        
        let newArgs = [];
        for (let j = 0; j < args.length; j++) {
          if (j % 2 === 0) {
             newArgs.push(args[j] + currentX);
          } else {
             newArgs.push(-args[j]);
          }
        }
        return command + newArgs.join(' ');
      });
      finalPath += modifiedD + ' ';
    }
    
    currentX += advX;
  }
  
  return finalPath.trim();
}

const font1 = '/home/abhishrent/.gemini/antigravity/brain/d72464f2-60a7-4924-b889-da9d5e7069b7/.system_generated/steps/15/content.md'; // Hershey-Script 1-stroke
const font2 = '/home/abhishrent/.gemini/antigravity/brain/d72464f2-60a7-4924-b889-da9d5e7069b7/.system_generated/steps/22/content.md'; // Custom-Script

console.log("Hershey:");
console.log(parseFont(font1, "yarn and flower"));
console.log("\nCustom:");
console.log(parseFont(font2, "yarn and flower"));
