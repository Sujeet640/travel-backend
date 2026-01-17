const nodemailer = require("nodemailer");
const enquiryCollection = require("../../Models/User/Enquiry");

exports.Enquiry = async (req, res) => {
  try {
    const { Name, Email, Destination, Number } = req.body;

    // Save to DB
    const newEnquiry = new enquiryCollection({
      Name,
      Email,
      Destination,
      Number,
    });
    const saveEnquiry = await newEnquiry.save();

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465
      auth: {
        user: process.env.AUTH_EMAIL,
        pass: process.env.EMAIL_AUTH_PASSWORD,
      },
    });

    // Admin email
    const AdminMailOption = {
      from: Email,
      to: process.env.AUTH_EMAIL,
      subject: `New Enquiry from DreamDestiny Travel Website | ${Name}`,
      text: `New enquiry received from ${Name}\nEmail: ${Email}\nDestination: ${Destination}\nNumber: ${Number}`, // fallback for plain text
      html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #2c3e50;">New Enquiry Received</h2>
      <p>A new enquiry has been submitted on <strong>DreamDestiny Travel Website</strong>. Details are below:</p>
      
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Name</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${Name}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${Email}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Destination</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${Destination}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Number</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${Number}</td>
        </tr>
      </table>

      <p style="margin-top: 20px; font-size: 14px; color: #555;">
        Please respond to the enquiry as soon as possible.
      </p>

      <hr style="border: 0; border-top: 1px solid #e0e0e0; margin-top: 20px;">
      <p style="font-size: 12px; color: #999;">
        DreamDestiny Travel System Notification
      </p>
    </div>
  `,
    };

    // User confirmation email
    const UserMailOption = {
      from: process.env.AUTH_EMAIL,
      to: Email,
      subject: "We received your enquiry",
      text: `Hi ${Name},\n\nWe received your enquiry about ${Destination}. We will contact you soon.\n\nRegards,\nDreamDestiny Travel Team`, // fallback for plain text
      html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #2c3e50;">Hello ${Name},</h2>
      <p>Thank you for contacting <strong>DreamDestiny Travel</strong>.</p>
      <p>We have received your enquiry about <strong>${Destination}</strong> and our team will get in touch with you shortly.</p>
      <hr style="border: 0; border-top: 1px solid #e0e0e0;">
      <p style="font-size: 14px; color: #555;">
        Regards,<br>
        <strong>DreamDestiny Travel Team</strong>
      </p>
      <p style="font-size: 12px; color: #999;">If you did not submit this enquiry, please ignore this email.</p>
    </div>
  `,
    };

    // Send emails
    await transporter.sendMail(AdminMailOption);
    await transporter.sendMail(UserMailOption);

    // Response
    res.status(201).json({
      message: "Enquiry emails sent successfully",
      data: saveEnquiry,
    });
  } catch (error) {
    res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};
