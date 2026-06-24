import { Router } from 'express';

const router = Router();

// Helper function to detect MIME type from magic bytes of a buffer
function detectMimeType(buffer) {
  if (buffer.length >= 4) {
    // PNG: 89 50 4E 47
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
      return 'image/png';
    }
    // GIF: 47 49 46 38 ('GIF8')
    if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38) {
      return 'image/gif';
    }
    // PDF: 25 50 44 46 ('%PDF')
    if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
      return 'application/pdf';
    }
    // ZIP: 50 4B 03 04 ('PK\x03\x04')
    if (buffer[0] === 0x50 && buffer[1] === 0x4B && buffer[2] === 0x03 && buffer[3] === 0x04) {
      return 'application/zip';
    }
  }
  if (buffer.length >= 3) {
    // JPEG: FF D8 FF
    if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
      return 'image/jpeg';
    }
  }
  
  // Text file detection
  let isText = true;
  for (let i = 0; i < Math.min(buffer.length, 512); i++) {
    const charCode = buffer[i];
    if (charCode < 32 && charCode !== 9 && charCode !== 10 && charCode !== 13) {
      isText = false;
      break;
    }
  }
  if (isText && buffer.length > 0) {
    return 'text/plain';
  }
  
  return 'application/octet-stream';
}

// GET Endpoint
router.get('/bfhl', (req, res) => {
  res.status(200).json({
    operation_code: 1
  });
});

// POST Endpoint
router.post('/bfhl', (req, res) => {
  try {
    const { data = [], file_b64 } = req.body;

    if (!Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        error: "Invalid input. 'data' must be an array of strings."
      });
    }

    const numbers = [];
    const alphabets = [];
    let highestLowercase = null;

    // Process data array
    data.forEach(item => {
      const strVal = String(item).trim();
      if (!strVal) return;

      // Check if it's a number
      if (/^\d+$/.test(strVal)) {
        numbers.push(strVal);
      } 
      // Check if it's a single alphabet character
      else if (/^[a-zA-Z]$/.test(strVal)) {
        alphabets.push(strVal);
        // Track the highest lowercase alphabet
        if (/^[a-z]$/.test(strVal)) {
          if (!highestLowercase || strVal > highestLowercase) {
            highestLowercase = strVal;
          }
        }
      }
    });

    // Handle file base64 field
    let file_valid = false;
    let file_mime_type = null;
    let file_size_kb = null;

    if (file_b64) {
      try {
        let mimeTypeFromPrefix = null;
        let base64StringClean = file_b64;

        // Check if base64 contains the data URL scheme (e.g. data:image/png;base64,...)
        const matches = file_b64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
        if (matches) {
          mimeTypeFromPrefix = matches[1];
          base64StringClean = matches[2];
        }

        // Remove any white spaces
        base64StringClean = base64StringClean.replace(/\s/g, '');

        // Verify character set for Base64 (A-Z, a-z, 0-9, +, /, and optional = padding)
        const isValidBase64 = /^[A-Za-z0-9+/]*={0,2}$/.test(base64StringClean);

        if (isValidBase64 && base64StringClean.length > 0) {
          const buffer = Buffer.from(base64StringClean, 'base64');
          if (buffer.length > 0) {
            file_valid = true;
            file_size_kb = parseFloat((buffer.length / 1024).toFixed(2));
            file_mime_type = mimeTypeFromPrefix || detectMimeType(buffer);
          }
        }
      } catch (err) {
        file_valid = false;
      }
    }

    // Dynamic response structure matching expectations
    const response = {
      is_success: true,
      user_id: process.env.USER_ID || "tamanna_sardana_24062002",
      email: process.env.USER_EMAIL || "tamanna.sardana2021@vitstudent.ac.in",
      roll_number: process.env.USER_ROLL_NUMBER || "VIT20210001",
      numbers,
      alphabets,
      highest_lowercase_alphabet: highestLowercase ? [highestLowercase] : [],
      file_valid
    };

    if (file_valid) {
      response.file_mime_type = file_mime_type;
      response.file_size_kb = file_size_kb;
    }

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({
      is_success: false,
      error: error.message
    });
  }
});

export default router;
