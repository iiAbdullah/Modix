import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// This is a one-time setup endpoint to create the test user
// In production, you'd remove this or protect it properly
export async function POST() {
  try {
    // Create admin client with service role key
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Create user with admin client
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: 'admin@logistics.com',
      password: 'admin123',
      email_confirm: true,
      user_metadata: {
        role: 'admin',
        name: 'System Administrator'
      }
    })

    if (error) {
      console.error('Error creating user:', error)
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json({
      message: 'User created successfully',
      user: {
        id: data.user.id,
        email: data.user.email
      }
    })

  } catch (error: any) {
    console.error('Setup user error:', error)
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    )
  }
}