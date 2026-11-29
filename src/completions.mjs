export function generateCompletion(shell) {
  const s = String(shell || '').toLowerCase();
  const cmds = 'list show search install validate completion --agent --target --all --json --no-color --version --help';
  if (s === 'bash') return '_sysadmin_skills_completions() {\n  local cur="\${COMP_WORDS[COMP_CWORD]}"\n  COMPREPLY=( $(compgen -W "' + cmds + '" -f -- "$cur") )\n}\ncomplete -F _sysadmin_skills_completions sysadmin-skills\n';
  if (s === 'zsh') return '#compdef sysadmin-skills\n_arguments "*:options:(' + cmds + ')"\n';
  if (s === 'fish') return 'complete -c sysadmin-skills -f\ncomplete -c sysadmin-skills -a "list show search install validate completion"\n';
  if (s === 'pwsh' || s === 'powershell') return 'Register-ArgumentCompleter -Native -CommandName sysadmin-skills -ScriptBlock {\n  param($wordToComplete)\n  @(\'list\',\'show\',\'search\',\'install\',\'validate\',\'completion\',\'--all\',\'--agent\',\'--target\',\'--json\') | Where-Object { $_ -like "$wordToComplete*" } | ForEach-Object { [System.Management.Automation.CompletionResult]::new($_, $_, \'ParameterValue\', $_) }\n}\n';
  throw new Error('Unsupported shell "' + shell + '". Choose bash, zsh, fish, or pwsh.');
}
