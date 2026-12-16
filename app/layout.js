/* =====================================================================
   ROOT LAYOUT — Om Sai Palace & Resort (Korji / Khagaul, Patna, Bihar)
   Banquet Hall · Resort · Weddings & Receptions · Engagements · Open 24 Hours
   ===================================================================== */

export const metadata = {
  title: "Om Sai Palace & Resort | AI Review Generator",
  description:
    "Share your experience with Om Sai Palace & Resort on Mohammadpur Korji Rd, near Ram Janki Chowk, Patna, Bihar — royal banquet hall, resort wedding venue, engagements, birthdays, anniversaries and 24-hour hospitality.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}
