/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  token: string
}

export const SignupEmail = ({ siteName, recipient, token }: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{token ? `${token} is your ${siteName} verification code` : `Verify your ${siteName} account`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>SCHOLARS UNIVERSITY</Text>
        <Heading style={h1}>Verify your email</Heading>
        <Text style={text}>
          Use the code below to finish creating your account{recipient ? ` for ${recipient}` : ''}.
        </Text>
        <Section style={codeBox}>
          <Text style={code}>{token}</Text>
        </Section>
        <Text style={text}>This code expires in 1 hour. Enter it on the verification screen to continue.</Text>
        <Text style={footer}>If you didn't create an account, you can safely ignore this email.</Text>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '28px 25px', maxWidth: '520px' }
const brand = {
  fontSize: '12px',
  letterSpacing: '3px',
  fontWeight: 'bold' as const,
  color: 'hsl(205, 95%, 45%)',
  margin: '0 0 18px',
}
const h1 = { fontSize: '22px', fontWeight: 'bold' as const, color: '#0f172a', margin: '0 0 16px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const codeBox = {
  backgroundColor: '#f1f5f9',
  border: '1px solid hsl(205, 95%, 85%)',
  borderRadius: '14px',
  padding: '18px 20px',
  textAlign: 'center' as const,
  margin: '0 0 20px',
}
const code = {
  fontSize: '32px',
  fontWeight: 'bold' as const,
  letterSpacing: '10px',
  color: '#0f172a',
  margin: '0',
}
const footer = { fontSize: '12px', color: '#999999', margin: '28px 0 0' }
