import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { DailyPlan } from '../types';
import { DAYS_OF_WEEK } from '../constants';

export const exportMealPlanToPdf = (mealPlan: DailyPlan[]) => {
  const doc = new jsPDF();

  // Ensure plan is sorted without mutating the original array
  const sortedPlan = [...mealPlan].sort((a, b) => DAYS_OF_WEEK.indexOf(a.day) - DAYS_OF_WEEK.indexOf(b.day));

  // Add a title
  doc.setFontSize(22);
  doc.text('Your 7-Day Meal Plan', 14, 20);
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text('Here is your personalized weekly recipe plan.', 14, 28);

  // Prepare data for the table
  const tableData = sortedPlan.map(plan => [
    plan.day,
    `${plan.breakfast.name} (${plan.breakfast.cookingTime} mins)\n${plan.breakfast.description}`,
    `${plan.lunch.name} (${plan.lunch.cookingTime} mins)\n${plan.lunch.description}`,
    `${plan.dinner.name} (${plan.dinner.cookingTime} mins)\n${plan.dinner.description}`,
  ]);

  // Create the table
  autoTable(doc, {
    head: [['Day', 'Breakfast', 'Lunch', 'Dinner']],
    body: tableData,
    startY: 35,
    headStyles: {
      fillColor: [154, 52, 18], // sienna/orange-800
      textColor: 255,
      fontSize: 12,
    },
    styles: {
      cellPadding: 3,
      fontSize: 10,
      valign: 'middle',
    },
    columnStyles: {
      0: { cellWidth: 25 }, // Day
      1: { cellWidth: 'auto' }, // Breakfast
      2: { cellWidth: 'auto' }, // Lunch
      3: { cellWidth: 'auto' }, // Dinner
    },
  });

  // Save the PDF
  doc.save('weekly-meal-plan.pdf');
};