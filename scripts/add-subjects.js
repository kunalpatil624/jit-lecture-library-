// This script adds a new subject to the Semester 3 of CSE branch
// Run this with: node scripts/add-subjects.js

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zzcwsqslkxarbmcdfugs.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp6Y3dzcXNsa3hhcmJtY2RmdWdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI0MDY2NzEsImV4cCI6MjA3Nzk4MjY3MX0.cM_1BXIYVVw3AYA8Ny5BbLslERo4JiYFHArXspxK3XA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  try {
    console.log('Connecting to Supabase...');
    
    // Step 1: Check if CSE branch exists, create it if not
    let { data: branches, error: branchError } = await supabase
      .from('branches')
      .select('id')
      .eq('code', 'CSE');
    
    if (branchError) {
      throw new Error(`Error getting CSE branch: ${branchError.message}`);
    }
    
    let branchId;
    
    if (!branches || branches.length === 0) {
      console.log('CSE branch not found. Creating it...');
      
      // Create CSE branch
      const { data: newBranch, error: createBranchError } = await supabase
        .from('branches')
        .insert({
          name: 'Computer Science Engineering',
          code: 'CSE',
          is_active: true,
          coming_soon: false
        })
        .select()
        .single();
      
      if (createBranchError) {
        throw new Error(`Error creating CSE branch: ${createBranchError.message}`);
      }
      
      branchId = newBranch.id;
      console.log(`Created CSE branch with ID: ${branchId}`);
    } else {
      branchId = branches[0].id;
      console.log(`Found CSE branch with ID: ${branchId}`);
    }
    
    // Step 2: Check if semester 3 exists, create it if not
    let { data: semesters, error: semesterError } = await supabase
      .from('semesters')
      .select('id')
      .eq('number', 3)
      .eq('branch_id', branchId);
    
    if (semesterError) {
      throw new Error(`Error checking for semester: ${semesterError.message}`);
    }
    
    let semesterId;
    
    if (!semesters || semesters.length === 0) {
      console.log('Creating Semester 3...');
      const { data: newSemester, error: createError } = await supabase
        .from('semesters')
        .insert({ number: 3, branch_id: branchId })
        .select()
        .single();
      
      if (createError) {
        throw new Error(`Error creating semester: ${createError.message}`);
      }
      
      semesterId = newSemester.id;
      console.log(`Created semester 3 with ID: ${semesterId}`);
    } else {
      semesterId = semesters[0].id;
      console.log(`Found existing semester 3 with ID: ${semesterId}`);
    }
    
    // Step 3: Add subjects to semester 3
    const subjectsToAdd = [
      {
        name: 'Data Structures and Algorithms',
        description: 'Learn essential data structures like arrays, linked lists, trees, graphs, and algorithms for sorting, searching, and graph traversal.',
        semester_id: semesterId,
        branch_id: branchId
      },
      {
        name: 'Object Oriented Programming',
        description: 'Study object-oriented programming concepts including classes, objects, inheritance, polymorphism, encapsulation, and design patterns.',
        semester_id: semesterId,
        branch_id: branchId
      },
      {
        name: 'Computer Organization',
        description: 'Understanding computer architecture, CPU design, memory hierarchy, and assembly language programming.',
        semester_id: semesterId,
        branch_id: branchId
      }
    ];
    
    console.log('Adding subjects...');
    
    for (const subject of subjectsToAdd) {
      // Check if subject already exists
      const { data: existing } = await supabase
        .from('subjects')
        .select('id')
        .eq('name', subject.name)
        .eq('semester_id', semesterId);
      
      if (existing && existing.length > 0) {
        console.log(`✓ Subject "${subject.name}" already exists`);
        continue;
      }
      
      // Create subject
      const { data: newSubject, error: createError } = await supabase
        .from('subjects')
        .insert(subject)
        .select()
        .single();
      
      if (createError) {
        console.error(`✗ Error creating subject "${subject.name}":`, createError.message);
      } else {
        console.log(`✓ Created subject "${subject.name}" with ID: ${newSubject.id}`);
      }
    }
    
    console.log('\n✅ Script completed successfully!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

main();