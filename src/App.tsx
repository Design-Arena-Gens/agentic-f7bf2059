import { useState } from 'react'
import './App.css'
import { Upload, Sparkles, Download, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

interface TransformedPrompt {
  original: string
  transformed: string
  dnaTraits: string[]
}

const eighties_animation_dna = {
  colorPalettes: [
    'vibrant neon pinks, electric blues, and hot magentas',
    'pastel sunset gradients with soft purples and oranges',
    'bold primary colors with high contrast black outlines',
    'chrome metallics with rainbow reflections',
    'day-glo fluorescent yellows, greens, and oranges'
  ],
  visualStyles: [
    'cel-shaded with thick black ink outlines',
    'airbrushed gradient backgrounds with star fields',
    'geometric angular shapes and sharp edges',
    'motion blur speed lines radiating from action',
    'halftone dot patterns and screen tone effects',
    'dramatic rim lighting with glowing highlights',
    'lens flare effects and light beam bursts'
  ],
  characterTraits: [
    'exaggerated spiky hair defying gravity',
    'oversized expressive eyes with multiple shine spots',
    'dynamic action poses with extreme foreshortening',
    'dramatic facial expressions with speed lines',
    'muscular physiques with defined anatomy',
    'flowing capes and ribbons billowing in wind',
    'transformation sequences with energy auras'
  ],
  atmosphericEffects: [
    'volumetric god rays piercing through clouds',
    'particle effects and energy sparkles',
    'dramatic backlighting with silhouettes',
    'heat distortion waves and shimmer effects',
    'lightning bolts and electrical arcs',
    'smoke trails and vapor effects',
    'lens flare from multiple light sources'
  ],
  compositionStyles: [
    'extreme low angle hero shots',
    'dutch angle tilted perspectives',
    'split screen with diagonal dividers',
    'circular vignette frame transitions',
    'speed lines converging to vanishing point',
    'dramatic close-ups of eyes and faces',
    'wide establishing shots with detailed backgrounds'
  ],
  motionEffects: [
    'smear frames for rapid movement',
    'impact frames with white flash',
    'slow motion with particle trails',
    'rotating camera angles mid-action',
    'zoom in/out with motion blur',
    'freeze frame with dramatic lighting',
    'looping background animation cycles'
  ]
}

function App() {
  const [prompts, setPrompts] = useState<string[]>([])
  const [transformedPrompts, setTransformedPrompts] = useState<TransformedPrompt[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string>('')

  const extractTextFromPDF = async (file: File): Promise<string[]> => {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    const prompts: string[] = []

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
      
      const lines = pageText.split(/[.\n]/).filter(line => line.trim().length > 20)
      prompts.push(...lines)
    }

    return prompts.filter(p => p.trim().length > 0)
  }

  const getRandomElements = <T,>(arr: T[], count: number): T[] => {
    const shuffled = [...arr].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count)
  }

  const transformPromptWith80sDNA = (prompt: string): TransformedPrompt => {
    const selectedTraits: string[] = []
    
    const colorPalette = getRandomElements(eighties_animation_dna.colorPalettes, 1)[0]
    selectedTraits.push(`Color: ${colorPalette}`)
    
    const visualStyles = getRandomElements(eighties_animation_dna.visualStyles, 2)
    selectedTraits.push(...visualStyles.map(s => `Style: ${s}`))
    
    const characterTrait = getRandomElements(eighties_animation_dna.characterTraits, 1)[0]
    selectedTraits.push(`Character: ${characterTrait}`)
    
    const atmosphericEffect = getRandomElements(eighties_animation_dna.atmosphericEffects, 1)[0]
    selectedTraits.push(`Atmosphere: ${atmosphericEffect}`)
    
    const composition = getRandomElements(eighties_animation_dna.compositionStyles, 1)[0]
    selectedTraits.push(`Composition: ${composition}`)
    
    const motionEffect = getRandomElements(eighties_animation_dna.motionEffects, 1)[0]
    selectedTraits.push(`Motion: ${motionEffect}`)

    const transformed = `${prompt}, 1980s anime style, ${colorPalette}, ${visualStyles.join(', ')}, ${characterTrait}, ${atmosphericEffect}, ${composition}, ${motionEffect}, retro animation aesthetic, vintage cel animation`

    return {
      original: prompt,
      transformed,
      dnaTraits: selectedTraits
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file')
      return
    }

    setIsProcessing(true)
    setError('')

    try {
      const extractedPrompts = await extractTextFromPDF(file)
      setPrompts(extractedPrompts)
      
      const transformed = extractedPrompts.map(prompt => 
        transformPromptWith80sDNA(prompt)
      )
      setTransformedPrompts(transformed)
    } catch (err) {
      setError('Error processing PDF. Please try again.')
      console.error(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const regeneratePrompt = (index: number) => {
    const newTransformed = transformPromptWith80sDNA(prompts[index])
    const updated = [...transformedPrompts]
    updated[index] = newTransformed
    setTransformedPrompts(updated)
  }

  const exportTransformedPrompts = () => {
    const text = transformedPrompts.map((tp, i) => 
      `PROMPT ${i + 1}\n\nOriginal:\n${tp.original}\n\nTransformed:\n${tp.transformed}\n\nDNA Traits:\n${tp.dnaTraits.join('\n')}\n\n${'='.repeat(80)}\n\n`
    ).join('')

    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '80s-anime-prompts.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-800 to-blue-900">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 mb-4">
            ✨ 80s Animation DNA Transformer ✨
          </h1>
          <p className="text-xl text-pink-200">
            Transform your image prompts with authentic 1980s anime aesthetics
          </p>
        </div>

        <Card className="mb-8 bg-black/40 border-pink-500/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-2xl text-cyan-300 flex items-center gap-2">
              <Upload className="w-6 h-6" />
              Upload Your Prompt PDF
            </CardTitle>
            <CardDescription className="text-pink-200">
              Upload a PDF containing image prompts to transform them with 1980s animation DNA
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4">
              <label className="cursor-pointer">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={isProcessing}
                />
                <Button 
                  className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
                  disabled={isProcessing}
                  asChild
                >
                  <span>
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Choose PDF File
                      </>
                    )}
                  </span>
                </Button>
              </label>

              {error && (
                <Alert className="bg-red-900/50 border-red-500">
                  <AlertDescription className="text-red-200">{error}</AlertDescription>
                </Alert>
              )}

              {transformedPrompts.length > 0 && (
                <Button
                  onClick={exportTransformedPrompts}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export All Prompts
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {transformedPrompts.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-center text-cyan-300 flex items-center justify-center gap-2">
              <Sparkles className="w-8 h-8" />
              Transformed Prompts ({transformedPrompts.length})
            </h2>

            {transformedPrompts.map((tp, index) => (
              <Card key={index} className="bg-black/40 border-purple-500/50 backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-xl text-pink-300 flex items-center justify-between">
                    <span>Prompt #{index + 1}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => regeneratePrompt(index)}
                      className="border-cyan-500 text-cyan-300 hover:bg-cyan-500/20"
                    >
                      <RefreshCw className="w-4 h-4 mr-1" />
                      Regenerate DNA
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold text-purple-300 mb-2">Original Prompt:</h3>
                    <p className="text-gray-300 bg-black/30 p-3 rounded border border-purple-500/30">
                      {tp.original}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-cyan-300 mb-2">80s Animation DNA Traits:</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {tp.dnaTraits.map((trait, i) => (
                        <div key={i} className="bg-gradient-to-r from-pink-900/30 to-purple-900/30 p-2 rounded border border-pink-500/30">
                          <p className="text-sm text-pink-200">{trait}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-green-300 mb-2">Transformed Prompt:</h3>
                    <p className="text-gray-200 bg-gradient-to-r from-purple-900/50 to-pink-900/50 p-4 rounded border border-cyan-500/50 font-mono text-sm">
                      {tp.transformed}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {transformedPrompts.length === 0 && !isProcessing && (
          <Card className="bg-black/40 border-cyan-500/50 backdrop-blur">
            <CardContent className="py-12">
              <div className="text-center text-cyan-200">
                <Sparkles className="w-16 h-16 mx-auto mb-4 text-pink-400" />
                <h3 className="text-2xl font-bold mb-2">Ready to Transform!</h3>
                <p className="text-lg">Upload a PDF to inject 1980s animation DNA into your prompts</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default App
