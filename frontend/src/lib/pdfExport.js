import jsPDF from "jspdf";

export function exportResultsToPDF(result, exam = "VITEEE") {
  if (!result || !Array.isArray(result.recommendations)) {
    throw new Error("Valid counselling results are required.");
  }

  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const left = 14;
  const maxWidth = pageWidth - 28;

  let y = 18;

  function addText(value, options = {}) {
    const size = options.size || 10;
    const lineHeight = options.lineHeight || 6;

    pdf.setFont(
      "helvetica",
      options.bold ? "bold" : "normal"
    );
    pdf.setFontSize(size);

    const lines = pdf.splitTextToSize(
      String(value ?? ""),
      maxWidth
    );

    if (y + lines.length * lineHeight > pageHeight - 15) {
      pdf.addPage();
      y = 18;
    }

    pdf.text(lines, left, y);
    y += lines.length * lineHeight + (options.gap ?? 2);
  }

  addText("VITEEE COUNSELLING RECOMMENDATIONS", {
    size: 16,
    bold: true,
    lineHeight: 8
  });

  addText(`Entrance exam: ${exam}`, { size: 11, bold: true });
  addText(`Generated on: ${new Date().toLocaleDateString("en-IN")}`);
  addText(`Candidate rank: ${result.input_echo?.rank ?? "Not available"}`);
  addText(
    `Total options evaluated: ${result.total_options_evaluated ?? "Not available"}`
  );
  addText(`Recommendations shown: ${result.recommendations.length}`);

  y += 3;

  addText("RECOMMENDED OPTIONS", {
    size: 13,
    bold: true,
    lineHeight: 7
  });

  if (result.recommendations.length === 0) {
    addText("No recommendations were returned.");
  }

  result.recommendations.forEach((item, index) => {
    addText(
      `${item.rank_position ?? index + 1}. ${item.branch} - ${item.campus} Campus`,
      { size: 11, bold: true }
    );

    addText(`Category: ${item.category}`);
    addText(`Risk classification: ${item.risk}`);
    addText(`Final score: ${item.final_score}`);
    addText(`Average historical cutoff: ${item.avg_cutoff}`);
    addText(
      `Historical cutoff range: ${item.min_cutoff} - ${item.max_cutoff}`
    );
    addText(
      `Annual fee: INR ${Number(item.annual_fee || 0).toLocaleString("en-IN")}`
    );
    addText(
      `Years available: ${(item.years_available || []).join(", ")}`
    );

    y += 3;
  });

  y += 2;

  addText("IMPORTANT NOTE", {
    size: 11,
    bold: true
  });

  addText(
    "These recommendations are indicative estimates based on the historical cutoff data available in this application. They do not guarantee admission. Verify current counselling rules, fees and cutoffs with the official institution."
  );

  pdf.save("VITEEE_Counselling_Recommendations.pdf");
}
