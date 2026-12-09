export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      application_events: {
        Row: {
          actor_id: string | null
          application_id: string
          created_at: string
          event: string
          id: string
          note: string | null
        }
        Insert: {
          actor_id?: string | null
          application_id: string
          created_at?: string
          event: string
          id?: string
          note?: string | null
        }
        Update: {
          actor_id?: string | null
          application_id?: string
          created_at?: string
          event?: string
          id?: string
          note?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "application_events_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          admin_notes: string | null
          background: string
          country: string | null
          created_at: string
          decided_at: string | null
          email: string
          full_name: string
          goals: string
          id: string
          info_request: string | null
          level: string | null
          prior_experience: string | null
          program_name: string
          program_slug: string
          reviewed_at: string | null
          reviewed_by: string | null
          school_slug: string | null
          status: string
          time_commitment: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          background: string
          country?: string | null
          created_at?: string
          decided_at?: string | null
          email: string
          full_name: string
          goals: string
          id?: string
          info_request?: string | null
          level?: string | null
          prior_experience?: string | null
          program_name: string
          program_slug: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          school_slug?: string | null
          status?: string
          time_commitment?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          background?: string
          country?: string | null
          created_at?: string
          decided_at?: string | null
          email?: string
          full_name?: string
          goals?: string
          id?: string
          info_request?: string | null
          level?: string | null
          prior_experience?: string | null
          program_name?: string
          program_slug?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          school_slug?: string | null
          status?: string
          time_commitment?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      assignments: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          due_date: string | null
          id: string
          instructions: string | null
          max_points: number
          objective: string | null
          order_index: number
          published: boolean
          requirements: string[]
          skills: string[]
          title: string
          updated_at: string
        }
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          instructions?: string | null
          max_points?: number
          objective?: string | null
          order_index?: number
          published?: boolean
          requirements?: string[]
          skills?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          due_date?: string | null
          id?: string
          instructions?: string | null
          max_points?: number
          objective?: string | null
          order_index?: number
          published?: boolean
          requirements?: string[]
          skills?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      certificates: {
        Row: {
          certificate_number: string
          course_id: string
          created_at: string
          id: string
          issued_at: string
          user_id: string
        }
        Insert: {
          certificate_number?: string
          course_id: string
          created_at?: string
          id?: string
          issued_at?: string
          user_id: string
        }
        Update: {
          certificate_number?: string
          course_id?: string
          created_at?: string
          id?: string
          issued_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificates_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          budget_range: string | null
          company: string | null
          created_at: string
          email: string
          id: string
          intent: string
          message: string
          name: string
          project_type: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          budget_range?: string | null
          company?: string | null
          created_at?: string
          email: string
          id?: string
          intent?: string
          message: string
          name: string
          project_type?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          budget_range?: string | null
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          intent?: string
          message?: string
          name?: string
          project_type?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      courses: {
        Row: {
          catalog_code: string | null
          category: string
          content_source: string
          created_at: string
          department_id: string
          description: string | null
          duration: string | null
          estimated_minutes: number
          icon: string
          id: string
          instructor: string | null
          instructor_name: string
          is_live: boolean
          level: string | null
          license: string | null
          objectives: string[]
          order_index: number
          published: boolean
          skills: string[]
          slug: string | null
          source_url: string | null
          status: string
          subject: string | null
          thumbnail: string | null
          title: string
          updated_at: string
        }
        Insert: {
          catalog_code?: string | null
          category?: string
          content_source?: string
          created_at?: string
          department_id: string
          description?: string | null
          duration?: string | null
          estimated_minutes?: number
          icon?: string
          id?: string
          instructor?: string | null
          instructor_name?: string
          is_live?: boolean
          level?: string | null
          license?: string | null
          objectives?: string[]
          order_index?: number
          published?: boolean
          skills?: string[]
          slug?: string | null
          source_url?: string | null
          status?: string
          subject?: string | null
          thumbnail?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          catalog_code?: string | null
          category?: string
          content_source?: string
          created_at?: string
          department_id?: string
          description?: string | null
          duration?: string | null
          estimated_minutes?: number
          icon?: string
          id?: string
          instructor?: string | null
          instructor_name?: string
          is_live?: boolean
          level?: string | null
          license?: string | null
          objectives?: string[]
          order_index?: number
          published?: boolean
          skills?: string[]
          slug?: string | null
          source_url?: string | null
          status?: string
          subject?: string | null
          thumbnail?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          completed_at: string | null
          course_id: string
          enrolled_at: string
          id: string
          last_lesson_id: string | null
          progress: number
          status: string
          requested_at: string
          reviewed_by: string | null
          reviewed_at: string | null
          decision_note: string | null
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          course_id: string
          enrolled_at?: string
          id?: string
          last_lesson_id?: string | null
          progress?: number
          status?: string
          requested_at?: string
          reviewed_by?: string | null
          reviewed_at?: string | null
          decision_note?: string | null
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          enrolled_at?: string
          id?: string
          last_lesson_id?: string | null
          progress?: number
          status?: string
          requested_at?: string
          reviewed_by?: string | null
          reviewed_at?: string | null
          decision_note?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty_lectures: {
        Row: {
          created_at: string
          duration_minutes: number | null
          faculty_id: string | null
          course_id: string | null
          id: string
          license: string | null
          published: boolean
          slug: string
          source_url: string | null
          summary: string
          title: string
          topic: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          created_at?: string
          duration_minutes?: number | null
          faculty_id?: string | null
          course_id?: string | null
          id?: string
          license?: string | null
          published?: boolean
          slug: string
          source_url?: string | null
          summary: string
          title: string
          topic: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          duration_minutes?: number | null
          faculty_id?: string | null
          id?: string
          license?: string | null
          published?: boolean
          slug?: string
          source_url?: string | null
          summary?: string
          title?: string
          topic?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "faculty_lectures_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faculty_lectures_faculty_id_fkey"
            columns: ["faculty_id"]
            isOneToOne: false
            referencedRelation: "faculty_members"
            referencedColumns: ["id"]
          },
        ]
      }
      faculty_members: {
        Row: {
          affiliation: string
          bio: string
          country: string
          created_at: string
          expertise: string[]
          id: string
          name: string
          profile_url: string
          published: boolean
          region: string
          relationship_status: string
          school_slugs: string[]
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          affiliation: string
          bio: string
          country?: string
          created_at?: string
          expertise?: string[]
          id?: string
          name: string
          profile_url: string
          published?: boolean
          region: string
          relationship_status: string
          school_slugs?: string[]
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          affiliation?: string
          bio?: string
          country?: string
          created_at?: string
          expertise?: string[]
          id?: string
          name?: string
          profile_url?: string
          published?: boolean
          region?: string
          relationship_status?: string
          school_slugs?: string[]
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      learning_paths: {
        Row: {
          code: string
          created_at: string
          icon: string
          id: string
          order_index: number
          outcomes: string[]
          published: boolean
          slug: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          code?: string
          created_at?: string
          icon?: string
          id?: string
          order_index?: number
          outcomes?: string[]
          published?: boolean
          slug: string
          summary?: string
          title: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          icon?: string
          id?: string
          order_index?: number
          outcomes?: string[]
          published?: boolean
          slug?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      lesson_progress: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          last_opened_at: string
          lesson_id: string
          progress_percent: number
          user_id: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          last_opened_at?: string
          lesson_id: string
          progress_percent?: number
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          last_opened_at?: string
          lesson_id?: string
          progress_percent?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lesson_resources: {
        Row: {
          attribution: string | null
          created_at: string
          id: string
          lesson_id: string
          license: string | null
          order_index: number
          resource_type: string
          source: string | null
          title: string
          url: string
        }
        Insert: {
          attribution?: string | null
          created_at?: string
          id?: string
          lesson_id: string
          license?: string | null
          order_index?: number
          resource_type?: string
          source?: string | null
          title: string
          url: string
        }
        Update: {
          attribution?: string | null
          created_at?: string
          id?: string
          lesson_id?: string
          license?: string | null
          order_index?: number
          resource_type?: string
          source?: string | null
          title?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_resources_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          content: string | null
          course_id: string
          created_at: string
          description: string | null
          estimated_minutes: number
          id: string
          is_published: boolean
          module_id: string | null
          objective: string | null
          order_index: number
          reading_url: string | null
          resources: Json
          slug: string | null
          title: string
          transcript: string | null
          updated_at: string
          video_caption_note: string | null
          video_url: string | null
        }
        Insert: {
          content?: string | null
          course_id: string
          created_at?: string
          description?: string | null
          estimated_minutes?: number
          id?: string
          is_published?: boolean
          module_id?: string | null
          objective?: string | null
          order_index?: number
          reading_url?: string | null
          resources?: Json
          slug?: string | null
          title: string
          transcript?: string | null
          updated_at?: string
          video_caption_note?: string | null
          video_url?: string | null
        }
        Update: {
          content?: string | null
          course_id?: string
          created_at?: string
          description?: string | null
          estimated_minutes?: number
          id?: string
          is_published?: boolean
          module_id?: string | null
          objective?: string | null
          order_index?: number
          reading_url?: string | null
          resources?: Json
          slug?: string | null
          title?: string
          transcript?: string | null
          updated_at?: string
          video_caption_note?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lessons_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          id: string
          order_index: number
          title: string
          updated_at: string
        }
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          id?: string
          order_index?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      path_courses: {
        Row: {
          course_id: string
          created_at: string
          id: string
          order_index: number
          path_id: string
        }
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          order_index?: number
          path_id: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          order_index?: number
          path_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "path_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "path_courses_path_id_fkey"
            columns: ["path_id"]
            isOneToOne: false
            referencedRelation: "learning_paths"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"]
          avatar_url: string | null
          bio: string | null
          company: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          job_title: string | null
          phone: string | null
          program_slug: string | null
          program_status: string | null
          student_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_type?: Database["public"]["Enums"]["account_type"]
          avatar_url?: string | null
          bio?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          phone?: string | null
          program_slug?: string | null
          program_status?: string | null
          student_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"]
          avatar_url?: string | null
          bio?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          job_title?: string | null
          phone?: string | null
          program_slug?: string | null
          program_status?: string | null
          student_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      project_requests: {
        Row: {
          admin_notes: string | null
          budget_range: string | null
          created_at: string
          description: string
          id: string
          project_name: string
          project_type: string
          status: string
          timeline: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          budget_range?: string | null
          created_at?: string
          description?: string
          id?: string
          project_name: string
          project_type?: string
          status?: string
          timeline?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          budget_range?: string | null
          created_at?: string
          description?: string
          id?: string
          project_name?: string
          project_type?: string
          status?: string
          timeline?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          answers: Json
          created_at: string
          id: string
          lesson_id: string
          passed: boolean
          percent: number
          quiz_id: string | null
          score: number
          total: number
          user_id: string
        }
        Insert: {
          answers?: Json
          created_at?: string
          id?: string
          lesson_id: string
          passed?: boolean
          percent?: number
          quiz_id?: string | null
          score?: number
          total?: number
          user_id: string
        }
        Update: {
          answers?: Json
          created_at?: string
          id?: string
          lesson_id?: string
          passed?: boolean
          percent?: number
          quiz_id?: string | null
          score?: number
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_questions: {
        Row: {
          accepted_answers: string[]
          correct_answer: number
          correct_answers: number[]
          created_at: string
          explanation: string | null
          id: string
          lesson_id: string
          options: Json
          order_index: number
          question: string
          question_type: string
          quiz_id: string | null
        }
        Insert: {
          accepted_answers?: string[]
          correct_answer: number
          correct_answers?: number[]
          created_at?: string
          explanation?: string | null
          id?: string
          lesson_id: string
          options?: Json
          order_index?: number
          question: string
          question_type?: string
          quiz_id?: string | null
        }
        Update: {
          accepted_answers?: string[]
          correct_answer?: number
          correct_answers?: number[]
          created_at?: string
          explanation?: string | null
          id?: string
          lesson_id?: string
          options?: Json
          order_index?: number
          question?: string
          question_type?: string
          quiz_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          id: string
          lesson_id: string
          passing_score: number
          questions: Json
          title: string
        }
        Insert: {
          created_at?: string
          id?: string
          lesson_id: string
          passing_score?: number
          questions?: Json
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          lesson_id?: string
          passing_score?: number
          questions?: Json
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "quizzes_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          assignment_id: string
          content: string
          created_at: string
          feedback: string | null
          file_url: string | null
          grade: number | null
          graded_at: string | null
          id: string
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          assignment_id: string
          content?: string
          created_at?: string
          feedback?: string | null
          file_url?: string | null
          grade?: number | null
          graded_at?: string | null
          id?: string
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          assignment_id?: string
          content?: string
          created_at?: string
          feedback?: string | null
          file_url?: string | null
          grade?: number | null
          graded_at?: string | null
          id?: string
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_assignment_id_fkey"
            columns: ["assignment_id"]
            isOneToOne: false
            referencedRelation: "assignments"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      quiz_questions_public: {
        Row: {
          created_at: string | null
          id: string | null
          lesson_id: string | null
          options: Json | null
          order_index: number | null
          question: string | null
          question_type: string | null
          quiz_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string | null
          lesson_id?: string | null
          options?: Json | null
          order_index?: number | null
          question?: string | null
          question_type?: string | null
          quiz_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          lesson_id?: string | null
          options?: Json | null
          order_index?: number | null
          question?: string | null
          question_type?: string | null
          quiz_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      grade_submission: {
        Args: { _feedback?: string | null; _grade: number; _submission_id: string }
        Returns: {
          assignment_id: string
          content: string
          created_at: string
          feedback: string | null
          file_url: string | null
          grade: number | null
          graded_at: string | null
          id: string
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
      }
      submit_assignment: {
        Args: { _assignment_id: string }
        Returns: {
          assignment_id: string
          content: string
          created_at: string
          feedback: string | null
          file_url: string | null
          grade: number | null
          graded_at: string | null
          id: string
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
      }
      course_teaching_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          course_id: string
          lesson_count: number
          total_minutes: number
        }[]
      }
      grade_quiz: {
        Args: { _answers: Json; _lesson_id: string; _quiz_id?: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      issue_certificate: {
        Args: { _course_id: string }
        Returns: {
          certificate_number: string
          course_id: string
          created_at: string
          id: string
          issued_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "certificates"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      recalc_course_progress: {
        Args: { _course_id: string; _user_id: string }
        Returns: undefined
      }
      review_application: {
        Args: {
          _application_id: string
          _course_slugs?: string[]
          _note?: string
          _status: string
        }
        Returns: Json
      }
      verify_certificate: {
        Args: { _certificate_number: string }
        Returns: {
          certificate_number: string
          course_title: string
          issued_at: string
          student_name: string
        }[]
      }
    }
    Enums: {
      account_type: "student" | "staff" | "client"
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      account_type: ["student", "staff", "client"],
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
