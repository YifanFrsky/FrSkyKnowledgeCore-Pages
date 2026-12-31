const $ = sel => document.querySelector(sel)
const sections = Array.from(document.querySelectorAll('.sheet'))
const titles = sections.map(section => section.querySelector('h1,h2').textContent)
const normalize = value => value.toLowerCase().normalize('NFKC').replace(/[−–]/g,'-')
const text = sections.map(section => normalize(section.innerText))
const search = $('#search')
const results = $('#results')
function showMatches() {
  const query = normalize(search.value.trim()).split(/\s+/).filter(Boolean)
  results.replaceChildren()
  results.hidden = !query.length
  if (!query.length) return
  sections.forEach((section, index) => {
    if (!query.every(term => text[index].includes(term))) return
    const a = document.createElement('a')
    a.textContent = String(index + 1).padStart(2,'0') + '  ' + titles[index]
    a.href = '#' + section.id
    results.append(a)
  })
  if (!results.childElementCount) results.textContent = 'No pages found. Try “magnet” or “Offset”.'
}
function resetSearch(){search.value = ''; showMatches()}
search.addEventListener('input', showMatches)
results.addEventListener('click', resetSearch)
search.addEventListener('keydown', e => {
  if (e.key === 'Escape') resetSearch()
  if (e.key === 'Enter') results.querySelector('a')?.click()
})
document.addEventListener('click', e => { if (!e.target.closest('.search')) resetSearch() })
$('#print').addEventListener('click', () => window.print())
$('.tools').hidden = false
const dialog = $('dialog')
for (const link of document.querySelectorAll('.photo a')) link.addEventListener('click', event => {
  if (!dialog.showModal) return
  event.preventDefault()
  $('dialog img').src = link.href
  $('dialog img').alt = link.querySelector('img').alt
  $('dialog p').textContent = link.nextElementSibling.textContent
  dialog.showModal()
})
$('dialog button').addEventListener('click', () => dialog.close())
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })
const range = $('#travel')
const compare = $('#compare')
const heights = [-100,-70,10,30,100]
function percent(num) {
  const value = Math.round(num * 10) / 10
  return (value < 0 ? '−' : value > 0 ? '+' : '') + Math.abs(value) + '%'
}
function redraw(){
  const travel = Number(range.value)
  const x = 2 * travel - 100
  const signed = x === 0 ? '0' : (x < 0 ? '−' : '+') + Math.abs(x)
  const p = travel / 25
  const row = Number.isInteger(p) ? 'P' + (1 + p) : 'P' + (1 + Math.floor(p)) + ' to P' + (1 + Math.ceil(p))
  $('#reading').textContent = travel + '% travel · ' + row + ' · X = Y = ' + signed + '%'
  $('#trace').setAttribute('transform', 'translate(' + (travel - 25) * 5 + ' 0)')
  $('#trace circle').setAttribute('cy', String(252 - travel * 2.16))
  // Linear illustration in the guide. The simulator's Smooth algorithm is separate.
  const left = Math.min(Math.floor(p), 3)
  const y = heights[left] + (p - left) * (heights[left+1] - heights[left])
  $('#edited-marker').setAttribute('y', String(144 - 1.08 * y - 7))
  $('#compare-reading').textContent = 'Edited Y = ' + percent(y) + ' · ' + percent(y-x).slice(0,-1) + ' pp from the ramp'
  for (const sel of ['#edited-line','#edited-marker','#compare-help','#compare-reading']) {
    $(sel).toggleAttribute('hidden', !compare.checked)
  }
  document.querySelectorAll('.jumps button').forEach(b => b.setAttribute('aria-pressed', b.dataset.at === range.value))
}
compare.addEventListener('change', redraw)
range.addEventListener('input', redraw)
document.querySelectorAll('.jumps button').forEach(b => b.addEventListener('click', () => {
  range.value = b.dataset.at
  redraw()
}))
$('.interactive').hidden = false
redraw()
let previous = range.value
let comparing = false
window.addEventListener('beforeprint', () => {previous = range.value;comparing = compare.checked;compare.checked = false;range.value = 25;redraw()})
window.addEventListener('afterprint', () => {range.value = previous;compare.checked = comparing;redraw()})
